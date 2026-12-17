import { prepareRandomComment } from '@_src/factories/comment.factory';
import { expect, test } from '@_src/fixtures/merge.fixtures';
import {
  getAuthorizationHeader,
  prepareArticlePayload,
} from '@_src/utils/api.util';

test.describe(
  'Verify comments CRUD operations',
  { tag: ['@GAD-R09-02', '@crud'] },
  () => {
    let articleId: number;
    let headers: { [key: string]: string };

    test.beforeAll('create an article', async ({ request }) => {
      //Login
      headers = await getAuthorizationHeader(request);

      //Create article
      const articlesUrl = '/api/articles';

      const articleData = prepareArticlePayload();

      const responseArticle = await request.post(articlesUrl, {
        headers,
        data: articleData,
      });

      const article = await responseArticle.json();
      articleId = article.id;
    });

    test('should not create a comment without a logged-in user', async ({
      request,
    }) => {
      // Arrange
      const expectedStatusCode = 401;
      const commentsUrl = '/api/comments';

      const randomCommentData = prepareRandomComment();

      const commentData = {
        article_id: articleId,
        body: randomCommentData.body,
        date: '2024-06-30T15:44:31Z',
      };

      //Act
      const response = await request.post(commentsUrl, {
        data: commentData,
      });

      // Assert
      expect(response.status()).toBe(expectedStatusCode);
    });

    test('should create a comment with logged-in user', async ({ request }) => {
      // Arrange
      const expectedStatusCode = 201;

      //Act
      const commentsUrl = '/api/comments';

      const randomCommentData = prepareRandomComment();

      const commentData = {
        article_id: articleId,
        body: randomCommentData.body,
        date: '2024-06-30T15:44:31Z',
      };

      //Act
      const response = await request.post(commentsUrl, {
        headers,
        data: commentData,
      });

      // Assert
      const actualResponseStatus = response.status();
      expect(
        actualResponseStatus,
        `expected status code ${expectedStatusCode}, and received ${actualResponseStatus}`,
      ).toBe(expectedStatusCode);

      const comment = await response.json();
      expect.soft(comment.body).toEqual(commentData.body);
    });
  },
);
