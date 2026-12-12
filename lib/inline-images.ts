/** 저장할 본문에 남아 있는 blob: 이미지만, 본문에 나오는 순서대로 고른다. 서버가 같은 순서로 첨부파일 주소로 바꾼다. */
export function collectInlineImages(content: string, images: ReadonlyMap<string, File>): File[] {
  const document = new DOMParser().parseFromString(content, 'text/html')
  return Array.from(document.querySelectorAll('img[src^="blob:"]'))
    .map((image) => images.get(image.getAttribute('src') ?? ''))
    .filter((file): file is File => Boolean(file))
}

/** 편집기에 넣을 수 있는 이미지 형식(seesaw-console과 같다). */
export const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']

/** 본문에 남아 있는 blob: 동영상 파일을 본문에 나오는 순서대로 고른다. */
export function collectInlineVideos(content: string, videos: ReadonlyMap<string, File>): File[] {
  const document = new DOMParser().parseFromString(content, 'text/html')
  return Array.from(document.querySelectorAll('video[src^="blob:"]'))
    .map((video) => videos.get(video.getAttribute('src') ?? ''))
    .filter((file): file is File => Boolean(file))
}

/** 편집기에 넣을 수 있는 동영상 파일 형식. */
export const VIDEO_TYPES = ['video/mp4', 'video/webm', 'video/quicktime']
