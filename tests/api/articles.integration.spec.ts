import { prepareArticlePayload } from '@_src/api/factories/article-payload.api.factory';
import { getAuthorizationHeader } from '@_src/api/factories/authorization-header.api.factory';
import { ArticlePayload, Headers, apiUrls } from '@_src/api/utils/api.util';
import { expect, test } from '@_src/ui/fixtures/merge.fixtures';
import { APIResponse } from '@playwright/test';

test.describe(
  'Verify articles CRUD operations',
  { tag: ['@GAD-R09-01', '@crud'] },
  () => {
    test(
      'should not create an article without a logged-in user',
      { tag: ['@GAD-R09-01', '@crud'] },
      async ({ request }) => {
        // Arrange
        const expectedStatusCode = 401;
        const articleData = prepareArticlePayload();
        //Act
        const response = await request.post(apiUrls.articlesUrl, {
          data: articleData,
        });

        // Assert
        expect(response.status()).toBe(expectedStatusCode);
      },
    );

    test.describe('CRUD operations', { tag: ['@GAD-R09-04', '@crud'] }, () => {
      let responseArticle: APIResponse;
      let headers: Headers;
      let articleData: ArticlePayload;

      test.beforeAll('should login', async ({ request }) => {
        headers = await getAuthorizationHeader(request);
      });

      test.beforeEach('create an article', async ({ request }) => {
        articleData = prepareArticlePayload();

        responseArticle = await request.post(apiUrls.articlesUrl, {
          headers,
          data: articleData,
        });

        // assert article exist
        const articleJson = await responseArticle.json();
        const expectedStatusCode = 200;
        await expect(async () => {
          const responseArticleCreated = await request.get(
            `${apiUrls.articlesUrl}/${articleJson.id}`,
          );
          expect(
            responseArticleCreated.status(),
            `Expected status: ${expectedStatusCode} and observed: ${responseArticleCreated.status()}`,
          ).toBe(expectedStatusCode);
        }).toPass({ timeout: 2_000 });
      });

      test(
        'should create an article with logged-in user',
        { tag: ['@GAD-R09-01', '@crud'] },
        async () => {
          // Arrange
          const expectedStatusCode = 201;

          // Assert
          const actualResponseStatus = responseArticle.status();
          expect(
            actualResponseStatus,
            `expected status code ${expectedStatusCode}, and received ${actualResponseStatus}`,
          ).toBe(expectedStatusCode);

          const articleJson = await responseArticle.json();
          expect.soft(articleJson.title).toEqual(articleData.title);
          expect.soft(articleJson.body).toEqual(articleData.body);
        },
      );

      test(
        'should delete an article with logged-in user',
        { tag: ['@GAD-R09-03', '@crud'] },
        async ({ request }) => {
          // Arrange
          const expectedStatusCode = 200;
          const articleJson = await responseArticle.json();
          const articleId = articleJson.id;

          //Act
          const responseArticleDelete = await request.delete(
            `${apiUrls.articlesUrl}/${articleId}`,
            {
              headers,
            },
          );

          // Assert
          const actualResponseStatus = responseArticleDelete.status();
          expect(
            actualResponseStatus,
            `expected status code ${expectedStatusCode}, and received ${actualResponseStatus}`,
          ).toBe(expectedStatusCode);

          // Assert check deleted article
          const responseArticleGet = await request.get(
            `${apiUrls.articlesUrl}/${articleId}`,
          );
          const expectedDeletedArticleStatusCode = 404;
          expect(
            responseArticleGet.status(),
            `expected status code ${expectedDeletedArticleStatusCode}, and received ${responseArticleGet.status()}`,
          ).toBe(expectedDeletedArticleStatusCode);
        },
      );

      test(
        'should not delete an article with non logged-in user',
        { tag: ['@GAD-R09-03', '@crud'] },
        async ({ request }) => {
          await new Promise((resolve) => setTimeout(resolve, 5000));
          // Arrange
          const expectedStatusCode = 401;
          const articleJson = await responseArticle.json();
          const articleId = articleJson.id;

          //Act
          const responseArticleDelete = await request.delete(
            `${apiUrls.articlesUrl}/${articleId}`,
          );

          // Assert
          const actualResponseStatus = responseArticleDelete.status();
          expect(
            actualResponseStatus,
            `expected status code ${expectedStatusCode}, and received ${actualResponseStatus}`,
          ).toBe(expectedStatusCode);

          // Assert check not deleted article
          const responseArticleGet = await request.get(
            `${apiUrls.articlesUrl}/${articleId}`,
          );
          const expectedNotDeletedArticleStatusCode = 200;
          expect(
            responseArticleGet.status(),
            `expected status code ${expectedNotDeletedArticleStatusCode}, and received ${responseArticleGet.status()}`,
          ).toBe(expectedNotDeletedArticleStatusCode);
        },
      );
    });
  },
);
