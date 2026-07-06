# Tension Seekerz - Tennis Game 🎾

- Author: **Etienne Jacquot** (Using Claude Opus 4.6)
- Version: **1.0.0**
- Source Code License: [LICENSE.md](./LICENSE.md) (https://opensource.org/licenses/MIT)
- Assets & Media License: [LICENSE-ASSETS.md](./LICENSE-ASSETS.md) (https://creativecommons.org/licenses/by-nc-nd/4.0/)
- App: https://www.ejacquot.com/tensionseekerz

## About

A pong-style tennis game built with React + Vite, featuring the Tension Seekerz logo character.

- This is a simple browser-based tennis/pong game where you control the Tension Seekerz character
- Use arrow keys to move your player up and down to deflect incoming tennis balls
- Built with React + Vite for fast development and easy deployment

## Licensing

This project is covered under two licenses. Foremost, the MIT license for the source code, and secondly, the CC BY-NC-ND 4.0 license for the assets used in the project. See the links above for full license details.

## How to Play

1. Click **"Let's Play!"** on the start screen
2. Use **↑ / ↓** arrow keys (or **W / S**) to move your player up and down
3. Deflect the tennis ball to score points
4. Get the ball past the opponent for bonus points (+2)
5. You have 3 lives — if the ball gets past you, you lose one
6. The game gets faster as your score increases!

## Development

- Make sure you have Node.js installed (v18+ recommended)
- Clone the repo and install dependencies
- Run the development server to play the game locally

```bash
npm install
npm run dev
```

## Build for Production

- Deploy the React build static files to AWS S3 with CloudFront (see here: https://docs.aws.amazon.com/AmazonS3/latest/userguide/WebsiteHosting.html)

```bash
export AWS_PROFILE=atn-developer
export AWS_CLOUDFRONT_ID=E3S1U2PUIOZIRW
export AWS_S3_BUCKET=www.ejacquot.com

# Build the Vite app                 
npm run build

# Sync dist/ to the tensionseekerz subfolder in your S3 bucket
aws s3 sync dist/ s3://$AWS_S3_BUCKET/tensionseekerz/ \
  --delete \
  --profile=$AWS_PROFILE

# Fix CSS content-type
aws s3 sync dist/assets/ s3://$AWS_S3_BUCKET/tensionseekerz/assets/ \
  --exclude "*" --include "*.css" \
  --content-type "text/css" \
  --profile=$AWS_PROFILE

# Fix JS content-type
aws s3 sync dist/assets/ s3://$AWS_S3_BUCKET/tensionseekerz/assets/ \
  --exclude "*" --include "*.js" \
  --content-type "application/javascript" \
  --profile=$AWS_PROFILE

# Invalidate CloudFront cache for the tensionseekerz path
aws cloudfront create-invalidation \
  --distribution-id $AWS_CLOUDFRONT_ID \
  --paths "/tensionseekerz/*" \
  --profile=$AWS_PROFILE```

The built files will be in the `dist/` directory, ready to deploy to any static hosting.

## Tech Stack

- React 18
- Vite 5
- Pure CSS (no extra dependencies)
- `requestAnimationFrame` game loop
