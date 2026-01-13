# Scoreboard API Service Module

## Overview
This module handles the backend logic for updating user scores and synchronizing the "Top 10 Leaderboard" in real-time across all connected clients.

## Features
1. **Live Updates:** Uses WebSockets to push the latest Top 10 scores to all connected clients immediately after a score update.
2. **Secure Score Updates:** Implements authorization and anti-tamper validation to prevent malicious actors from inflating scores.
3. **Efficiency:** Optimized to handle high-frequency updates without overloading the database.

## Architecture Diagram

The flow of execution from the user performing an action to the scoreboard updating:

```mermaid
sequenceDiagram
    participant User as User (Client)
    participant API as API Server
    participant DB as Database
    participant Cache as Redis / Memory
    participant WS as WebSocket Service

    User->>API: POST /score/update (Auth Token)
    activate API
    API->>API: Validate Auth Token
    API->>API: Validate Score Increase Logic
    API->>DB: Update User Score
    API->>Cache: Update Top 10 Leaderboard (Sorted Set)
    API->>WS: Publish "top10_update" Event
    API-->>User: 200 OK (New Score)
    deactivate API

    WS-->>User: Broadcast new Top 10 list