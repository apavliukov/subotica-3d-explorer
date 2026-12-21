# Subotica 3D Explorer — Project Brief

## 1. Project Overview

Build a browser-based first-person 3D exploration experience of a real area in Subotica, Serbia.

The initial scope is approximately 300 × 300 meters around Subotica City Hall.

The project should demonstrate how AI-assisted development and automated geospatial data processing can transform publicly available geographic information into an interactive 3D urban environment.

The visual reference is OpenAI's Paris Atlas, particularly its approach to combining real geographic data, 3D geometry, Blender and Three.js.

## 2. Main Objectives

- Reconstruct a real urban area using OpenStreetMap data.
- Generate 3D buildings with geographically accurate positions and footprints.
- Reproduce roads, sidewalks and basic urban infrastructure.
- Add architectural details and visual materials where source data allows.
- Implement first-person navigation.
- Make the experience accessible through a web browser.
- Automate the data processing and deployment pipeline.

## 3. AI Integration

GPT-6.3 Astra should be the primary AI model used during development through Codex.

AI integration within the application should be evaluated separately.

Potential AI tasks:
- Enrich incomplete building metadata.
- Classify architectural characteristics.
- Analyze available photographs of buildings.
- Generate structured visual descriptions.
- Assist with the creation of selected architectural assets.

AI-generated assumptions must be distinguishable from verified geographic data.

All AI operations must support caching and cost tracking.

## 4. Technical Requirements

Preferred technologies:

- Three.js for browser-based 3D rendering.
- Python for geospatial processing.
- OpenStreetMap as the primary geographic data source.
- Blender for optional 3D asset processing.
- Docker for application containerization.
- GitHub Actions for CI/CD.
- GitHub Pages or another free hosting option.
- GitHub repository for version control.

Technology choices can be adjusted if a better solution is identified.

## 5. DevOps Requirements

- Reproducible development environment.
- Docker-based application setup.
- Automated CI/CD pipeline.
- Automated build and deployment.
- Basic application health monitoring.
- Build and asset size reporting.
- Error logging.
- Documented deployment procedure.

Terraform is optional and should only be introduced if it provides practical value.

## 6. Budget Constraints

The project must be developed with a near-zero budget.

Constraints:
- Prefer free and open-source technologies.
- Use existing ChatGPT Plus / Codex access for AI-assisted development.
- Avoid unnecessary API calls.
- No paid hosting unless absolutely necessary.
- AI API spending must be explicitly tracked and limited.
- Cache all reusable AI results.

Initial optional API budget: $10–15.

## 7. Scope Limitations

The initial release does not require:
- Full-city reconstruction.
- Photorealistic reconstruction of every building.
- Interior exploration.
- Traffic simulation.
- Public transport simulation.
- Multiplayer functionality.
- Mobile application.

Prioritize a convincing and geographically accurate outdoor environment.

## 8. Expected Deliverables

1. Working browser-based 3D environment.
2. First-person navigation.
3. Automated OSM data processing pipeline.
4. AI enrichment component or documented AI integration.
5. Docker configuration.
6. GitHub Actions CI/CD.
7. Basic monitoring and logging.
8. Architecture documentation.
9. Cost breakdown.
10. Instructions for reproducing the project.

## 9. Definition of Done

A user can open a public URL, explore the selected area of Subotica in 3D, and walk through its streets.

A developer can reproduce the environment and run the data pipeline using documented commands.

The project must demonstrate automated processing, controlled AI usage and reproducible deployment.