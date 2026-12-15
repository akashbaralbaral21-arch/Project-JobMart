Feature: Profiles, Skills, Company Profiles, and Job Postings (Stories 7 to 12)

  Scenario: Story 7 & 8 - Seeker profile and deduplicated skill management
    Given a verified "seeker" user "seeker@nepal.org" with password "Password123!"
    When I log in with email "seeker@nepal.org" and password "Password123!"
    And I save my seeker profile in "Kathmandu" with 1 year experience and "Bachelors"
    And I add skill "Python" at level "Advanced"
    And I add skill "python" at level "Beginner"
    Then the response should contain "already in your skill list"

  Scenario: Story 9, 10, 11, 12 - Employer creates company, posts job, edits/closes, seeker browses
    Given a verified "employer" user "hr@company.np" with password "Password123!"
    When I log in with email "hr@company.np" and password "Password123!"
    And I save company "Himalaya AI" in "Kathmandu"
    And I publish job "Junior Flask Developer" in "Kathmandu" requiring "Python, Flask"
    Then browsing "/jobs" should contain "Junior Flask Developer"
