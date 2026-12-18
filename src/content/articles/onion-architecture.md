---
title: 'Onion Architecture for dummies'
description: 'A beginner-friendly guide to understanding Onion Architecture.'
pubDate: 'January 15, 2024'
tags: ['Architecture', 'Software Development', 'Design Patterns', 'Onion Architecture', 'Clean Architecture', 'Software Design', 'Architectural Patterns', 'Beginner']
---

Ever wondered how to structure your software projects for better maintainability and scalability? Look no further! In this blog post, we'll explore the concept of Onion Architecture in a way that's easy to understand, even if you're new to software design patterns.

## What is Onion Architecture?

In simple terms, Onion Architecture is a way of organizing your code into layers, like the layers of an onion. Each layer has a specific role, and dependencies only point inward, towards the centre. This design helps keep your core business logic independent from external concerns like databases or user interfaces.

## The Layers of Onion Architecture

1. **Core Layer**: This is the innermost layer and contains your domain entities and business rules. It does not depend on any other layer.
2. **Application Layer**: This layer contains application services that orchestrate the business logic, plus the interfaces they need (such as repositories). It depends only on the Core Layer.
3. **Infrastructure Layer**: This outer layer deals with external systems like databases, file systems, or web services. It implements the interfaces defined further in, so it depends on the Application and Core layers.
4. **Presentation Layer**: Also an outer layer, it handles user interactions, such as web pages or APIs. It calls the Application Layer and can use Core types.

### Think of it like this:

```
[ Presentation ]      [ Infrastructure ]    <- outer ring
          \                 /
           v               v
          [ Application Layer ]
                    |
                    v
             [  Core Layer  ]              <- centre
```

Arrows show dependencies. An outer layer can use any layer inside it, but an inner layer never knows about anything outside it.

## Benefits of Onion Architecture
- **Separation of Concerns**: Each layer has a clear responsibility, making it easier to manage and understand the code.
- **Testability**: Since the core logic is independent of external systems, you can easily write unit tests for your business logic.
- **Maintainability**: Changes in one layer have minimal impact on other layers, making it easier to update and maintain the codebase.
- **Flexibility**: You can swap out external systems (like databases) without affecting the core business logic.

## How to Implement Onion Architecture

1. **Define your domain entities** in the Core Layer as plain Java classes.
2. **Write application services** in the Application Layer, and define interfaces there for anything they need from the outside world, such as a `UserRepository`.
3. **Implement those interfaces** in the Infrastructure Layer, where you talk to databases or other external systems.
4. **Build your controllers or UI components** in the Presentation Layer that interact with the Application Layer services.

Find below some example folder structures for different types of projects following the Onion Architecture:

#### Java Spring Boot project example

```
com.example.project
│
├── core
│   └── domain
│       └── User.java
├── application
│   ├── service
│   │   └── UserService.java
│   └── port
│       └── UserRepository.java
├── infrastructure
│   └── repository
│       └── UserRepositoryImpl.java
└── presentation
    └── controller
        └── UserController.java
```

#### Node.js backend project example

```
src/
├── core
│   └── models
│       └── user.js
├── application
│   ├── services
│   │   └── userService.js
│   └── ports
│       └── userRepository.js
├── infrastructure
│   └── repositories
│       └── userRepository.js
└── presentation
    └── routes
        └── userRoutes.js
```

#### React frontend project example

```
src/
├── core
│   └── models
│       └── User.js
├── application
│   └── services
│       └── UserService.js
├── infrastructure
│   └── api
│       └── UserApi.js
└── presentation
    └── components
        └── UserComponent.js
```

## Conclusion
Onion Architecture is a powerful design pattern that can help you build robust and maintainable software applications. By organizing your code into distinct layers, you can achieve better separation of concerns, testability, and flexibility. Give it a try in your next project and see the benefits for yourself!

Happy coding! 🚀