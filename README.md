# Peta Desa Enterprise

Peta Desa Enterprise is a multi-tenant Software as a Service (SaaS) platform designed for geospatial data management and village administration. It enables organizations to manage spatial assets, digitize village infrastructure, and facilitate public reporting through an integrated Geographic Information System (GIS).

## Key Features

### Multi-Tenancy
-   **Tenant Isolation**: Secure data separation for each organization (village or district).
-   **Custom Subdomains**: Each tenant operates on a dedicated subdomain.
-   **Role-Based Access Control (RBAC)**: Granular permission management for Super Admins, Tenant Admins, and Staff.

### Geographic Information System (GIS)
-   **Spatial Data Management**: Import, export, and manage geospatial layers (GeoJSON, Shapefile).
-   **Interactive Mapping**: Advanced map viewer with digitization tools (Point, Line, Polygon).
-   **GeoServer Integration**: High-performance map serving via WMS/WFS standards.

### Administration & Billing
-   **Subscription Management**: Multiple tier support (Free, Pro, Enterprise) with quota enforcement.
-   **Payment Gateway**: Integrated with Midtrans for automated billing and invoicing.
-   **System Configuration**: Centralized management for maintenance mode, security policies, and email settings.

### Public Engagement
-   **Citizen Reporting**: Platform for residents to submit geolocation-based infrastructure reports.
-   **Public Maps**: Configurable public-facing maps for transparency and information dissemination.

## Technology Stack

-   **Frontend**: SvelteKit, Tailwind CSS, DaisyUI
-   **Backend**: SvelteKit Server Actions
-   **Database**: PostgreSQL with PostGIS extension
-   **ORM**: Drizzle ORM
-   **Authentication**: Custom session-based auth with Argon2 hashing
-   **Map Engine**: OpenLayers
-   **Map Server**: GeoServer (Dockerized)

## Prerequisites

-   Node.js v20 or higher
-   PostgreSQL v15 or higher with PostGIS enabled
-   Docker (for GeoServer)

## Installation

1.  **Clone the Repository**
    ```sh
    git clone https://github.com/your-org/peta-desa.git
    cd peta-desa
    ```

2.  **Install Dependencies**
    ```sh
    npm install
    ```

3.  **Environment Configuration**
    Copy the example environment file and update the credentials.
    ```sh
    cp .env.example .env
    ```
    Ensure you configure the `DATABASE_URL` and `GEO_SERVER_URL` correctly.

4.  **Database Migration**
    Apply the database schema.
    ```sh
    npm run db:push
    ```

5.  **Start Development Server**
    ```sh
    npm run dev
    ```

## Deployment

The application is containerized and ready for deployment using Docker Compose.

1.  **Build and Run**
    ```sh
    docker-compose -f docker-compose.prod.yml up -d --build
    ```

2.  **Maintenance**
    To access the administrative panel in production, navigate to `/login` and sign in with a Super Admin account.

## Documentation

-   **User Manual**: See `MANUAL.md` for operational guides.
-   **Deployment Guide**: See `DEPLOY.md` for server setup instructions.

## Contributing

We welcome contributions! Please read our [CONTRIBUTING.md](CONTRIBUTING.md) for details on our code of conduct and the process for submitting pull requests.

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

Copyright (c) 2024 Peta Desa. All rights reserved.
