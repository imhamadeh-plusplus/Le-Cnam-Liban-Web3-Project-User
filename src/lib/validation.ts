export const INPUT_LIMITS = {
  VIDEO_TITLE_MAX: 120,
  VIDEO_DESCRIPTION_MAX: 5000,
  COMMENT_MAX: 2000,
  CHANNEL_NAME_MAX: 60,
  CHANNEL_BIO_MAX: 500,
  AI_QUESTION_MAX: 500,
  SEARCH_QUERY_MAX: 200,
  USERNAME_MIN: 3,
  USERNAME_MAX: 30,
} as const;

export const PUBLIC_USER_SELECT = {
  id: true,
  name: true,
  username: true,
  image: true,
} as const;
