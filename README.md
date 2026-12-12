# Eventora

## Deployment configuration

- Deploy the frontend from the `vite-project` directory. Set `VITE_API_URL` to the backend URL ending in `/api`, for example `https://your-backend.example.com/api`.
- Set the backend environment variables `MONGO_URI`, `JWT_SECRET`, and `CLIENT_ORIGIN`. `CLIENT_ORIGIN` must be the exact deployed frontend origin, without a trailing slash. Separate multiple origins with commas.
- Set `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` on the backend if event image uploads are enabled.
- Frontend `VITE_` variables are embedded at build time; rebuild and redeploy the frontend after changing them.
- Keep secrets in the hosting provider's environment settings. Do not commit `.env` files.
