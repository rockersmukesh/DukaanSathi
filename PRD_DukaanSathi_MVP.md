# Product Requirements Document (PRD)

# **DukaanSathi -- AI Back Office for Bharat's MSMEs (MVP)**

**Theme:** AI Agents for Bharat's Businesses\
**Version:** 1.0 (Hackathon MVP)\
**Development Timeline:** 1 Day

------------------------------------------------------------------------

# 1. Product Overview

**DukaanSathi** is an AI-powered business assistant designed for small
businesses (MSMEs) in India. It helps shop owners manage daily
operations through a simple chat interface instead of navigating complex
software.

For the hackathon MVP, the focus is on three common tasks:

-   Creating invoices
-   Checking inventory
-   Answering business questions

The user interacts with the AI in natural language, and the system
performs the requested action while updating business records.

**Example**

> **User:** Create an invoice for Ramesh with 2 bags of rice.\
> **AI:** Invoice #1005 created successfully. Total: ₹1,600.

This demonstrates how AI agents can simplify day-to-day business
operations for MSMEs.

------------------------------------------------------------------------

# 2. Problem Statement

Many small businesses in India still rely on manual registers,
notebooks, or spreadsheets to manage invoices and inventory. Existing
ERP systems are often too expensive or complicated.

As a result, business owners spend valuable time on repetitive
administrative tasks instead of growing their business.

DukaanSathi simplifies these operations using an AI assistant that
understands natural language and performs business tasks automatically.

------------------------------------------------------------------------

# 3. Objective

Build an AI-powered assistant that enables business owners to:

-   Create invoices using natural language
-   Check product stock
-   View today's sales summary
-   Ask simple business-related questions

The MVP should demonstrate how AI can automate common business workflows
through a conversational interface.

------------------------------------------------------------------------

# 4. Target Users

## Primary Users

-   Kirana Stores
-   Grocery Shops
-   Medical Stores
-   Electronics Shops
-   Small Retail Businesses
-   Local Traders

------------------------------------------------------------------------

# 5. Scope (MVP)

## Included Features

-   AI Chat Assistant
-   Invoice Generation
-   Inventory Lookup
-   Sales Summary Dashboard
-   Product Management (Basic CRUD)
-   Customer Management (Basic)
-   AI-generated business responses

## Excluded Features

-   GST Filing
-   WhatsApp Integration
-   Voice Assistant
-   Multi-language Support
-   Payment Gateway
-   Barcode Scanner
-   Supplier Management
-   Purchase Orders
-   Expense Tracking
-   Analytics Dashboard
-   User Roles & Permissions
-   Mobile App

------------------------------------------------------------------------

# 6. User Flow

``` text
Login
   │
   ▼
Dashboard
   │
   ▼
Open AI Assistant
   │
   ▼
Type Business Request
   │
   ▼
AI Understands Request
   │
   ▼
Execute Business Action
   │
   ▼
Update Database
   │
   ▼
Show Confirmation
```

------------------------------------------------------------------------

# 7. Functional Requirements

## Module 1 -- Dashboard

Displays:

-   Total Products
-   Today's Sales
-   Recent Invoices
-   Low Stock Products

## Module 2 -- AI Business Assistant

Example commands:

-   Create invoice for Amit
-   Show today's sales
-   Check stock of Sugar
-   Show low stock products
-   Find customer Rahul

The AI interprets the request and performs the appropriate business
action.

## Module 3 -- Invoice Management

-   Create Invoice
-   View Invoice
-   Invoice History
-   Customer Details
-   Product List
-   Quantity
-   Total Amount
-   Download PDF Invoice

## Module 4 -- Inventory

-   Add Product
-   Update Product
-   Delete Product
-   Product List
-   Stock Quantity
-   Low Stock Indicator

## Module 5 -- Customer Management

-   Add Customer
-   View Customer
-   Customer Purchase History

------------------------------------------------------------------------

# 8. Pages

## Landing Page

-   Hero Section
-   Features
-   About
-   Login Button

## Login

-   Email
-   Password

## Dashboard

Cards:

-   Products
-   Today's Sales
-   Recent Invoices
-   Low Stock

Quick Actions:

-   Create Invoice
-   Add Product
-   Open AI Assistant

## AI Assistant

Simple chat interface for business commands.

## Products

-   Product List
-   Add
-   Edit
-   Delete

## Customers

-   Customer List
-   Purchase History

## Invoices

-   Create Invoice
-   Invoice History
-   Download Invoice

------------------------------------------------------------------------

# 9. AI Prompt

``` text
You are an AI business assistant for a small retail shop.

Understand the user's request.

Supported tasks:
- Create Invoice
- Check Product Stock
- Find Customer
- Show Today's Sales

Respond professionally and clearly.

If required information is missing, ask a follow-up question.
```

------------------------------------------------------------------------

# 10. Database (Simplified)

## Products

-   Product ID
-   Product Name
-   Price
-   Stock Quantity

## Customers

-   Customer ID
-   Name
-   Phone

## Invoices

-   Invoice ID
-   Customer ID
-   Date
-   Total Amount

## Invoice Items

-   Invoice Item ID
-   Invoice ID
-   Product ID
-   Quantity
-   Price

------------------------------------------------------------------------

# 11. Technology Stack

## Frontend

-   Next.js
-   React
-   Tailwind CSS
-   TypeScript

## Backend

-   FastAPI (Python)

## Database

-   MySQL

## AI

-   OpenAI Codex / GPT-5.5 (Responses API)

## Deployment

-   Frontend: Vercel
-   Backend: Railway or Render
-   Database: MySQL

------------------------------------------------------------------------

# 12. Non-Functional Requirements

-   Responsive UI
-   Clean and simple design
-   Fast AI responses
-   Secure API key management
-   Basic validation

------------------------------------------------------------------------

# 13. Success Criteria

Users should be able to:

-   Log in
-   Manage products and customers
-   Create invoices using AI
-   Check inventory through natural language
-   View today's sales
-   Download invoices

------------------------------------------------------------------------

# 14. Future Enhancements

-   WhatsApp integration
-   Voice assistant
-   GST automation
-   UPI integration
-   AI demand forecasting
-   Multi-store support
-   Supplier management
-   OCR bill scanning
-   Advanced analytics

------------------------------------------------------------------------

# 15. Demo Scenario

1.  Log in.
2.  Add products.
3.  Open AI Assistant.
4.  Type: **"Create an invoice for Ramesh with 2 bags of rice."**
5.  AI creates the invoice and updates inventory.
6.  Ask: **"How many bags of rice are left?"**
7.  AI displays the stock.
8.  Ask: **"Show today's sales."**
9.  AI displays the sales summary.
10. Download the invoice.

------------------------------------------------------------------------

# Deliverables

-   Landing Page
-   Login
-   Dashboard
-   AI Chat Assistant
-   Product Management
-   Customer Management
-   Invoice Management
-   Inventory Lookup
-   Sales Summary
-   PDF Invoice Download
