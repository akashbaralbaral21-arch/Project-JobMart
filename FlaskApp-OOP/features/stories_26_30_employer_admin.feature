Feature: Employer Dashboard, Applicant Ranking, Evaluation, and Admin Moderation (Stories 26 to 30)

  Scenario: Story 26, 27, 28, 29, 30 - Employer dashboard, applicant ranking, admin evaluation & moderation
    Given an open job "Data Analyst" by "Cloud Nepal" in "Kathmandu" requiring "Python, SQL"
    And a verified "seeker" user "analyst@nepal.org" with password "Password123!"
    When I log in with email "admin@jobmart.np" and password "AdminPass123!"
    And I import team evaluation pairs CSV for the first job and "analyst@nepal.org"
    Then the response should contain "Imported 1"
    When I visit "/api/admin/evaluation/report"
    Then the response should contain "precision@3"
    When I moderate the first job to "removed" with reason "Expired"
    Then the response should contain "moderate_job_removed"
