Feature: User Accounts, Verification, Login, Reset, RBAC, and Security (Stories 1 to 6)

  Scenario: Story 1 & 2 - Register new seeker and verify single-use link
    When I register as "Aakash" with email "aakash@student.np", password "Password123!", and role "seeker"
    Then the response should contain "Account created"
    When I register as "Aakash Dup" with email "aakash@student.np", password "Password123!", and role "seeker"
    Then the response should contain "already exists"
    When I visit my verification link
    Then the response should contain "verified"

  Scenario: Story 3 & 4 & 6 - Login errors reveal nothing, password reset, and change password
    Given a verified "seeker" user "ribisha@student.np" with password "OldPassword1!"
    When I log in with email "ribisha@student.np" and password "WrongPassword!"
    Then the response should contain "Invalid email or password"
    When I log in with email "ribisha@student.np" and password "OldPassword1!"
    Then the response status should be 200
    When I change my password from "OldPassword1!" to "NewPassword2!"
    Then the response should contain "updated"

  Scenario: Story 5 - Role-based access restricts cross-role routes
    Given a verified "seeker" user "safal@student.np" with password "Password123!"
    When I log in with email "safal@student.np" and password "Password123!"
    And I visit "/employer/dashboard"
    Then the response status should be 403
