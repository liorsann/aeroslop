# AeroBalance

A single-screen site for loading an F-16I and seeing its weight and asymmetry update as you go.
It replaces the manual Excel sheet: only items that fit can be hung on a station.

> **The aircraft, station and item figures are rounded demonstration values, not official data.**
> Replace `backend/src/database/seed/seed-data.ts` and `backend/src/catalog/aircraft.ts` with data
> from the official publications before relying on any result.

## Run it

Needs Docker.

```sh
cp .env.example .env    # then fill in JWT_SECRET and POSTGRES_PASSWORD
docker compose up --build
```

Open http://localhost:8000. Tables and starting data are created on the first start.

### In the browser, without installing anything

[Open it in GitHub Codespaces](https://codespaces.new/liorsann/aeroslop). It starts by itself. When
the terminal shows the address of the site, open it. The first start takes several minutes.

## Parts

| Folder        | What it is                                 | Built with                                                        |
| ------------- | ------------------------------------------ | ----------------------------------------------------------------- |
| `frontend`    | The site                                   | React, TypeScript, Chakra UI, Redux Toolkit, RTK Query, AG Grid, Zod |
| `backend`     | REST API, users, validation, database      | NestJS, Sequelize, PostgreSQL                                     |
| `calc-server` | Weight, asymmetry and load arrangement     | Spring Boot                                                       |

The browser talks only to `backend`, which collects the data and sends it to `calc-server`.

## Develop without Docker

Needs Node 22, Java 21 and PostgreSQL with a user and database named `aerobalance`.

```sh
cd calc-server && ./mvnw spring-boot:run                              # port 8080
cd backend && cp .env.example .env && npm ci && npm run start:dev     # port 3000, set JWT_SECRET first
cd frontend && npm ci && npm run dev                                  # port 5173
```

## Tests

```sh
cd calc-server && ./mvnw test
cd backend && npm test && npm run test:e2e
cd frontend && npm test
```

`test:e2e` erases and rebuilds the database in `TEST_DATABASE_URL` (default: `aerobalance_test` on
localhost). It refuses to run on a database whose name does not end in `_test`.

## API

All paths start with `/api`. Paths marked 🔒 require logging in.

| Method and path                                    | Purpose                                      |
| -------------------------------------------------- | -------------------------------------------- |
| `GET /aircraft`, `/stations`, `/labels`, `/items`  | Data the screen is built from                |
| `POST /items`, `PUT /items/:id`, `DELETE /items/:id` 🔒 | Manage items; deletion is a soft delete  |
| `GET /configurations`, `GET /configurations/:id` 🔒 | List and load your own configurations       |
| `POST /configurations`, `PUT`, `DELETE /configurations/:id` 🔒 | Save, update and delete          |
| `POST /calculations/summary`                       | Weights, asymmetry and items that do not fit |
| `POST /calculations/arrangement`                   | The most balanced arrangement                |
| `POST /auth/register`, `/login`, `/logout`, `GET /auth/session` | Users                           |

## How it calculates

- **Total weight** = empty aircraft + full internal fuel + everything on the stations.
- **Landing weight** = total weight − fuel consumed.
- **Asymmetry** = |left moment − right moment|, where moment = weight × distance from the centerline.
- **Balanced arrangement** moves whole assemblies (pylon, rack and bombs together) between stations
  they fit. It is an exact branch-and-bound search; among equally balanced results it picks the one
  that moves the fewest loads. See `ArrangementOptimizer.java`.

Weights are in lb, distances in ft, moments in lb·ft. Distances left of the centerline are negative.
