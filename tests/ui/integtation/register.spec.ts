import { prepareRandomUser } from '@_src/ui/factories/user.factory';
import { expect, test } from '@_src/ui/fixtures/merge.fixtures';
import { RegisterUserModel } from '@_src/ui/models/user.model';

test.describe('Verify register and login', () => {
  let registerUserData: RegisterUserModel;

  test.beforeEach(async () => {
    registerUserData = prepareRandomUser();
  });

  test(
    'register with correct data and login',
    { tag: ['@GAD-R03-01', '@GAD-R03-02', '@GAD-R03-03'] },
    async ({ registerPage }) => {
      // Arrange
      const expectedAlertPopupText = 'User created';
      const expectedLoginTitle = 'Login';
      const expectedWelcomeTitle = 'Welcome';

      // Act

      const loginPage = await registerPage.register(registerUserData);

      //Assert
      await expect(registerPage.alertPopup).toHaveText(expectedAlertPopupText);

      await loginPage.waitForPageToLoadUrl();
      const titleLogin = await loginPage.getTitle();
      expect.soft(titleLogin).toContain(expectedLoginTitle);

      //Assert test login
      const welcomePage = await loginPage.login({
        userEmail: registerUserData.userEmail,
        userPassword: registerUserData.userPassword,
      });

      const titleWelcome = await welcomePage.getTitle();
      expect(titleWelcome).toContain(expectedWelcomeTitle);
    },
  );

  test(
    'not register with incorrect data - non valid email',
    { tag: ['@GAD-R03-04'] },
    async ({ registerPage }) => {
      // Arrange
      const expectedAlertText = 'Please provide a valid email address';
      registerUserData.userEmail = '456#e';

      // Act
      await registerPage.register(registerUserData);

      // //Assert
      await expect(registerPage.emailErrorText).toHaveText(expectedAlertText);
    },
  );

  test(
    'not register with incorrect data - email not provided',
    { tag: ['@GAD-R03-04'] },
    async ({ registerPage }) => {
      // Arrange

      const expectedAlertText = 'This field is required';

      // Act
      await registerPage.userFirstNameInput.fill(
        registerUserData.userFirstName,
      );
      await registerPage.userLastNameInput.fill(registerUserData.userLastName);
      await registerPage.userPasswordInput.fill(registerUserData.userPassword);
      await registerPage.registerButton.click();

      // //Assert
      await expect(registerPage.emailErrorText).toHaveText(expectedAlertText);
    },
  );
});
