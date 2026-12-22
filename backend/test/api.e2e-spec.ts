import type { ArrangementRequest } from '../src/calculations/calc-server.types.js';
import type { ItemView } from '../src/items/item-view.js';
import { startTestApp, TestApp } from './test-app.js';

const calcServer = {
  summary: vi.fn(() => Promise.resolve({ totalWeight: 123 })),
  arrangement: vi.fn(),
};

describe('API', () => {
  let testApp: TestApp;
  let client: ReturnType<TestApp['client']>;
  let items: Map<string, ItemView>;
  let stations: Map<string, number>;

  const password = 'correct horse';
  const itemId = (name: string) => items.get(name)!.id;
  const node = (index: number, name: string, rest = {}) => ({
    index,
    itemId: itemId(name),
    ...rest,
  });
  const loadItems = async () => {
    const { body } = await client.get('/api/items').expect(200);
    items = new Map((body as ItemView[]).map((item) => [item.name, item]));
  };
  /** The body of a request that saves the item as it is. */
  const editable = (name: string) => {
    const item = items.get(name)!;
    return {
      name: item.name,
      weight: item.weight,
      labelIds: item.labelIds,
      stationIds: item.stationIds,
      parentItemIds: item.parentItemIds,
      ...(item.maxItems && {
        maxItems: item.maxItems,
        childItemIds: item.childItemIds,
      }),
    };
  };
  const newBomb = (name: string) => ({
    name,
    type: 'ammunition',
    weight: 250,
    labelIds: [],
    stationIds: [],
    parentItemIds: [itemId('TER-9A Rack')],
  });
  const bombLoad = (bomb = 'MK-82', numOfItems = 3) => [
    {
      stationId: stations.get('3')!,
      nodes: [
        node(0, 'Wing Weapon Pylon'),
        node(1, 'TER-9A Rack'),
        node(2, bomb, { numOfItems }),
      ],
    },
  ];

  beforeAll(async () => {
    testApp = await startTestApp(calcServer);
    client = testApp.client();
    await client
      .post('/api/auth/register')
      .send({ username: 'dana', password })
      .expect(201);
    const { body } = await client.get('/api/stations').expect(200);
    stations = new Map(
      (body as { id: number; name: string }[]).map((s) => [s.name, s.id]),
    );
    await loadItems();
  });

  afterAll(() => testApp.app.close());

  describe('users', () => {
    it('keeps the session in a cookie that scripts cannot read', async () => {
      const response = await testApp
        .client()
        .post('/api/auth/login')
        .send({ username: 'DANA', password })
        .expect(200);
      expect(response.headers['set-cookie'][0]).toMatch(
        /HttpOnly; SameSite=Strict/,
      );
      expect(JSON.stringify(response.body)).not.toContain('assword');
    });

    it('rejects a wrong password and an unknown user the same way', async () => {
      const wrong = await testApp
        .client()
        .post('/api/auth/login')
        .send({ username: 'dana', password: 'wrong password' })
        .expect(401);
      const unknown = await testApp
        .client()
        .post('/api/auth/login')
        .send({ username: 'nobody', password })
        .expect(401);
      expect(wrong.body).toEqual(unknown.body);
    });

    it('does not allow the same name twice', () =>
      testApp
        .client()
        .post('/api/auth/register')
        .send({ username: 'Dana', password })
        .expect(409));

    it('reports who is logged in, and ends the session on logout', async () => {
      const visitor = testApp.client();
      await visitor.get('/api/auth/session').expect(200, { user: null });
      await visitor
        .post('/api/auth/register')
        .send({ username: 'visitor', password })
        .expect(201);
      const { body } = await visitor.get('/api/auth/session').expect(200);
      expect(body).toMatchObject({ user: { username: 'visitor' } });
      await visitor.post('/api/auth/logout').expect(204);
      await visitor.get('/api/auth/session').expect(200, { user: null });
    });
  });

  describe('items', () => {
    it('can be read, but not changed, without logging in', async () => {
      const visitor = testApp.client();
      await visitor.get('/api/items').expect(200);
      await visitor.post('/api/items').send(newBomb('X')).expect(401);
      await visitor.delete(`/api/items/${itemId('MK-82')}`).expect(401);
    });

    it('adds a carrier with what it hangs on and what hangs on it', async () => {
      const { body } = await client
        .post('/api/items')
        .send({
          name: 'New rack',
          type: 'itemCarrier',
          weight: 80,
          labelIds: [1],
          stationIds: [stations.get('5')],
          parentItemIds: [itemId('Wing Weapon Pylon')],
          childItemIds: [itemId('MK-82')],
          maxItems: 2,
        })
        .expect(201);
      expect(body).toMatchObject({
        maxItems: 2,
        parentItemIds: [itemId('Wing Weapon Pylon')],
        childItemIds: [itemId('MK-82')],
        isDeleted: false,
      });
      await loadItems();
      expect(items.get('MK-82')!.parentItemIds).toContain(body.id);
    });

    it('edits everything except the type', async () => {
      const { body } = await client
        .post('/api/items')
        .send(newBomb('To edit'))
        .expect(201);
      const { type, ...fields } = newBomb('Edited');
      const edited = await client
        .put(`/api/items/${body.id}`)
        .send({ ...fields, weight: 300 })
        .expect(200);
      expect(edited.body).toMatchObject({ name: 'Edited', weight: 300, type });
      await client
        .put(`/api/items/${body.id}`)
        .send({ ...fields, type: 'fuelTank' })
        .expect(400);
    });

    it('requires the fields of the type, and only those', async () => {
      const bomb = newBomb('Bad');
      const post = (body: object) => client.post('/api/items').send(body);
      await post({ ...bomb, type: 'fuelTank' }).expect(400);
      await post({ ...bomb, type: 'itemCarrier' }).expect(400);
      await post({ ...bomb, maxItems: 2 }).expect(400);
      await post({ ...bomb, fullWeightOfFuel: 100 }).expect(400);
    });

    it('rejects impossible items', async () => {
      const bomb = newBomb('Bad');
      const post = (body: object) => client.post('/api/items').send(body);
      await post({ ...bomb, weight: -5 }).expect(400);
      await post({ ...bomb, parentItemIds: [] }).expect(400);
      await post({ ...bomb, parentItemIds: [itemId('MK-82')] }).expect(400);
      await post({ ...bomb, labelIds: [9999] }).expect(400);
      await post({ ...bomb, name: 'mk-82' }).expect(409);
      await loadItems();
      expect(items.has('Bad')).toBe(false);
    });

    it('does not let a carrier hang on itself', async () => {
      const { body } = await client
        .put(`/api/items/${itemId('TER-9A Rack')}`)
        .send({
          ...editable('TER-9A Rack'),
          childItemIds: [itemId('Wing Weapon Pylon')],
        })
        .expect(400);
      expect(body.message).toContain('מעגל');
    });
  });

  describe('configurations', () => {
    const save = (name: string, chains: object[], agent = client) =>
      agent.post('/api/configurations').send({ name, chains });

    it('are only for logged-in users', async () => {
      const visitor = testApp.client();
      await visitor.get('/api/configurations').expect(401);
      await save('X', bombLoad(), visitor).expect(401);
    });

    it('are saved, listed, loaded, replaced and deleted', async () => {
      const saved = await save('Strike', bombLoad()).expect(201);
      const url = `/api/configurations/${saved.body.id}`;
      const list = await client.get('/api/configurations').expect(200);
      expect(list.body).toMatchObject([{ name: 'Strike' }]);

      const loaded = await client.get(url).expect(200);
      expect(loaded.body.chains[0].nodes).toEqual([
        node(0, 'Wing Weapon Pylon', { numOfItems: 1, fuelWeight: null }),
        node(1, 'TER-9A Rack', { numOfItems: 1, fuelWeight: null }),
        node(2, 'MK-82', { numOfItems: 3, fuelWeight: null }),
      ]);

      await client
        .put(url)
        .send({ name: 'Strike 2', chains: bombLoad('GBU-12', 1) })
        .expect(200);
      const replaced = await client.get(url).expect(200);
      expect(replaced.body).toMatchObject({ name: 'Strike 2' });
      expect(replaced.body.chains).toHaveLength(1);
      expect(replaced.body.chains[0].nodes[2].itemId).toBe(itemId('GBU-12'));

      await client.delete(url).expect(204);
      await client.get(url).expect(404);
    });

    it('are private to their user', async () => {
      const { body } = await save('Private', bombLoad()).expect(201);
      const url = `/api/configurations/${body.id}`;
      const stranger = testApp.client();
      await stranger
        .post('/api/auth/register')
        .send({ username: 'stranger', password })
        .expect(201);
      await stranger.get(url).expect(404);
      await stranger.delete(url).expect(404);
      await stranger.put(url).send({ name: 'Mine', chains: [] }).expect(404);
      await client.get(url).expect(200);
      // Names only have to be unique per user.
      await save('Private', bombLoad(), stranger).expect(201);
      await save('Private', bombLoad()).expect(409);
    });

    it('cannot contain nonsense', async () => {
      await save('Bad', bombLoad('MK-82', 4)).expect(400);
      await save('Bad', bombLoad('MK-82', -1)).expect(400);
      await save('Bad', bombLoad('AIM-120C', 1)).expect(400);
      await save('Bad', [...bombLoad(), ...bombLoad()]).expect(400);
      const [chain] = bombLoad();
      chain.nodes[2].index = 5;
      await save('Bad', [chain]).expect(400);
    });

    it('keep deleted items, which cannot be used in new ones', async () => {
      const created = await client
        .post('/api/items')
        .send(newBomb('Retired'))
        .expect(201);
      await loadItems();
      const { body } = await save('Old', bombLoad('Retired')).expect(201);
      await client.delete(`/api/items/${created.body.id}`).expect(204);

      const url = `/api/configurations/${body.id}`;
      const loaded = await client.get(url).expect(200);
      expect(loaded.body.chains).toEqual(body.chains);
      const all = await client.get('/api/items').expect(200);
      expect(
        (all.body as ItemView[]).find(({ id }) => id === created.body.id),
      ).toMatchObject({ name: 'Retired', isDeleted: true });

      await save('New', bombLoad('Retired')).expect(400);
      await client
        .put(url)
        .send({ name: 'Old, renamed', chains: bombLoad('Retired', 2) })
        .expect(200);
      // The name is free again.
      await client.post('/api/items').send(newBomb('Retired')).expect(201);
    });

    it('survive an edit of an item that is attached to a deleted one', async () => {
      const { body: rack } = await client
        .post('/api/items')
        .send({
          ...newBomb('Old rack'),
          type: 'itemCarrier',
          parentItemIds: [itemId('Wing Weapon Pylon')],
          childItemIds: [itemId('MK-84')],
          maxItems: 1,
        })
        .expect(201);
      await client.delete(`/api/items/${rack.id}`).expect(204);
      const { body } = await client
        .put(`/api/items/${itemId('MK-84')}`)
        .send({ ...editable('MK-84'), weight: 1980 })
        .expect(200);
      expect(body.parentItemIds).toContain(rack.id);
    });
  });

  describe('calculations', () => {
    it('sends weights, distances and quantities to the calculation server', async () => {
      const { body } = await testApp
        .client()
        .post('/api/calculations/summary')
        .send({ chains: bombLoad(), fuelConsumed: 1000 })
        .expect(200);
      expect(body).toEqual({ totalWeight: 123, problems: [] });
      expect(calcServer.summary).toHaveBeenCalledWith({
        aircraft: { emptyWeight: 21_000, internalFuel: 8_850 },
        stations: [
          {
            stationId: stations.get('3'),
            distanceFromCenter: -10,
            items: [
              { unitWeight: 290, quantity: 1, fuelWeight: 0 },
              { unitWeight: 93, quantity: 1, fuelWeight: 0 },
              { unitWeight: 510, quantity: 3, fuelWeight: 0 },
            ],
          },
        ],
        fuelConsumed: 1000,
      });
    });

    it('reports items that do not fit instead of failing', async () => {
      const { body } = await client
        .post('/api/calculations/summary')
        .send({ chains: bombLoad('MK-82', 9), fuelConsumed: 0 })
        .expect(200);
      expect(body.problems).toMatchObject([{ index: 2 }]);
    });

    it('rearranges whole chains and returns them on their new stations', async () => {
      const target = stations.get('7')!;
      calcServer.arrangement.mockImplementation((request: ArrangementRequest) =>
        Promise.resolve({
          assignments: [{ loadId: 0, stationId: target }],
          asymmetry: { value: 0 },
          movedLoads: request.loads.length,
        }),
      );
      const { body } = await client
        .post('/api/calculations/arrangement')
        .send({ chains: bombLoad() })
        .expect(200);
      expect(body.movedLoads).toBe(1);
      expect(body.chains[0].stationId).toBe(target);
      expect(body.chains[0].nodes).toHaveLength(3);
      expect(
        calcServer.arrangement.mock.calls[0][0].loads[0].allowedStationIds,
      ).toEqual(['3', '4', '6', '7'].map((name) => stations.get(name)));
    });
  });

  it('slows down password guessing', async () => {
    const attacker = testApp.client();
    const statuses: number[] = [];
    for (let i = 0; i < 25; i++) {
      const { status } = await attacker
        .post('/api/auth/login')
        .send({ username: 'dana', password: `guess number ${i}` });
      statuses.push(status);
    }
    expect(statuses.at(-1)).toBe(429);
  });
});
