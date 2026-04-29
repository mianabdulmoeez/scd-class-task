# Auth API Testing

Base URL:

```text
http://localhost:3001
```

## 1. Register

Method:

```text
POST
```

URL:

```text
http://localhost:3001/auth/register
```

Body:

```json
{
  "name": "Ali",
  "email": "ali@test.com",
  "password": "123456"
}
```

## 2. Login

Method:

```text
POST
```

URL:

```text
http://localhost:3001/auth/login
```

Body:

```json
{
  "email": "ali@test.com",
  "password": "123456"
}
```

Expected response:

```json
{
  "access_token": "<JWT>",
  "user": {
    "id": 1,
    "name": "Ali",
    "email": "ali@test.com"
  }
}
```

## 3. Profile

Method:

```text
GET
```

URL:

```text
http://localhost:3001/auth/profile
```

Headers:

```text
Authorization: Bearer <JWT>
```

## Notes

- Start backend with `npm run start:dev` inside `backend`.
- Start frontend with `npm run dev` inside `frontend`.
- Registered users are stored in `backend/data/users.json`.
- If you delete `backend/data/users.json`, your registered users will be removed.
