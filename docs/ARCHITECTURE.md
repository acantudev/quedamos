<\!-- docs/ARCHITECTURE.md -->
# System Architecture & Database Schema

## Refined PostgreSQL Schema

```mermaid
erDiagram
    USERS ||--o{ EVENT_ATTENDEES : "goes to"
    USERS ||--o{ CONNECTIONS : "follows"
    EVENT_SERIES ||--o{ EVENTS : "spawns"
    VENUES ||--o{ EVENTS : "hosts"
    EVENTS ||--o{ EVENT_ATTENDEES : "contains"

    USERS {
        uuid id
        string given_name
        string lastname
        string email
        point location
        text[] interests
    }
    EVENTS {
        uuid id
        uuid series_id
        uuid venue_id
        string title
        text description
        timestamp start_time
        timestamp end_time
    }
    VENUES {
        uuid id
        string name
        point location
    }
    EVENT_ATTENDEES {
        uuid user_id
        uuid event_id
        timestamp joined_at
    }
```
