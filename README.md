# FLS Todo App

A serverless todo list app built with Vue 3 (frontend) and AWS Lambda + DynamoDB (backend).

_This is a showcase application for the Future Leadership Summit Hamburg 2026._

## Features
- User authentication (bcrypt)
- Add todos and mark them as done
- Data persisted in DynamoDB

## Frontend
Vue 3 · Vite · Tailwind CSS · `VITE_API_URL` for backend config

## Backend
Node.js Lambda functions with DynamoDB.

**Lambda Functions:**
- `login` — `POST /login` authenticate user
- `addTodo` — `GET /todos` list todos, `POST /todos` create todo
- `markDone` — `PUT /todos/{id}/done` mark todo as done

Seed default user: `node backend/seed.mjs --table <name>`

## Infrastructure

Currently this repository does not provide any infrastructure. Under /specs you can find

- an empty file to place your infrastructure plan
- a file containing some best practices for Terraform