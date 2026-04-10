# AI Video Generator

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

A Node.js wrapper for the Haiper AI video generation API. This project provides a simple Express.js server for generating AI-powered videos from text prompts or images.

## Features

- **Text-to-Video Generation**: Generate videos from natural language prompts
- **Image-to-Video Generation**: Animate static images into dynamic videos
- **Customizable Parameters**: Control duration, aspect ratio, and camera movement
- **Token Caching**: Automatic token management with 24-hour caching
- **Task Tracking**: Built-in task management system to monitor generation progress
- **Watermark-Free URLs**: Generate watermark-free video download links
- **Async Processing**: Long-running jobs with polling for completion status

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **HTTP Client**: Axios
- **Environment Management**: dotenv

## Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/ai-video-generator.git
cd ai-video-generator
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

4. Edit `.env` with your Haiper AI credentials:
```
CLIENT_ID=your_client_id_here
CLIENT_SECRET=your_client_secret_here
```

## Getting Credentials

To use this project, you need Haiper AI API credentials:

1. Visit [Haiper AI](https://haiper.ai/)
2. Create an account and access the API dashboard
3. Generate OAuth credentials (Client ID and Client Secret)
4. Add them to your `.env` file

## Usage

Start the server:
```bash
node app.js
```

The server runs on port `8001` by default.

## API Endpoints

### Generate Video

**POST** `/generate-video`

Generate a video from a text prompt or image.

**Request Body:**
```json
{
  "prompt": "A serene forest under moonlight with gentle rustling leaves",
  "duration": 4,
  "aspect_ratio": "16:9",
  "source_image": "https://example.com/image.jpg",
  "camera_movement": "none",
  "negative_prompt": "blurry, low quality",
  "seed": -1
}
```

**Parameters:**
- `prompt` (string, required): Text description of the video to generate
- `negative_prompt` (string, optional): What NOT to include in the video
- `source_image` (string, optional): URL of an image to animate (for image-to-video)
- `duration` (number, optional): Video duration in seconds. Supported values: 2, 4, 8. Default: 4
- `aspect_ratio` (string, optional): Video aspect ratio. Supported: '16:9', '9:16', '3:4', '4:3', '1:1'. Default: '16:9'
- `camera_movement` (string, optional): Camera movement type. Default: 'none'
- `seed` (number, optional): Random seed for reproducibility. Default: -1

**Response:**
```json
{
  "message": "任务完成",
  "generationId": "673f56fd568811762587f5a3",
  "videoUrl": "https://cdnvb4.haiper.ai/jobs/.../result.mp4.watermark_free?...",
  "expireTime": "2024-11-21T16:55:06.620Z"
}
```

**Note**: Video generation typically takes 3-5 minutes for a 4-second video. The endpoint polls for completion and returns once the video is ready.

### Get Tasks

**GET** `/tasks`

Retrieve all generation tasks and their statuses.

**Response:**
```json
{
  "task_id_1": {
    "prompt": "A serene forest under moonlight",
    "status": "succeed",
    "createdAt": "2024-11-21T15:51:26.494Z"
  },
  "task_id_2": {
    "prompt": "...",
    "status": "pending",
    "createdAt": "2024-11-21T15:36:46.310Z"
  }
}
```

## Project Structure

```
├── api-core/
│   ├── auth.js              # OAuth token management
│   ├── videoGeneration.js   # Haiper API video generation methods
│   └── taskManager.js       # Task persistence and tracking
├── api-data/
│   ├── token.json           # Cached access token
│   └── tasks.json           # Generated task history
├── app.js                   # Express server and API routes
├── .env                     # Environment variables (not committed)
├── .env.example             # Example environment file
├── .gitignore               # Git ignore rules
├── package.json             # Project dependencies
└── README.md                # This file
```

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `CLIENT_ID` | Haiper AI OAuth Client ID | Yes |
| `CLIENT_SECRET` | Haiper AI OAuth Client Secret | Yes |

## Key Implementation Details

- **Token Caching**: Access tokens are cached locally for 24 hours to reduce API calls
- **Async Polling**: The `/generate-video` endpoint blocks and polls the Haiper API until video generation completes (typically 3-5 minutes)
- **Task Persistence**: Generated tasks are saved to `api-data/tasks.json` for later reference
- **Watermark Removal**: The API provides watermark-free download URLs with expiration times

## Generating Quality Videos

Here are some tips for better video generation:

1. **Descriptive Prompts**: Be specific about style, mood, and visual details
   - Bad: "A dog"
   - Good: "A golden retriever running through a sunny meadow with flowers, cinematic quality, warm lighting"

2. **Negative Prompts**: Exclude unwanted elements
   - Example: "blurry, distorted, low quality, watermarked"

3. **Aspect Ratios**: Choose based on your use case
   - 16:9 for landscape/cinema
   - 9:16 for mobile/vertical
   - 1:1 for square content

4. **Duration Strategy**: Start with 2-second clips and extend if needed
   - 2s videos generate quickly
   - 4s takes ~3-5 minutes
   - 8s takes longer but provides more content

## Error Handling

The API returns appropriate HTTP status codes:
- `200`: Video successfully generated
- `400`: Missing required parameters
- `500`: API error or generation failure

## License

This project is licensed under the MIT License. See the LICENSE file for details.

## Support

For issues with:
- **Haiper API**: Visit [Haiper Documentation](https://haiper.ai/)
- **This Wrapper**: Check the GitHub issues page

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
