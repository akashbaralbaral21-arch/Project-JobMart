Feature: CV Upload, Applications, Discovery Search/Filters/Sort, and Saved Jobs (Stories 13 to 20)

  Scenario: Story 13 & 14 & 20 - Upload private CV, save job, and apply once per job
    Given an open job "Backend Intern" by "NepalTech" in "Kathmandu" requiring "Python"
    And a verified "seeker" user "dev@nepal.org" with password "Password123!"
    When I log in with email "dev@nepal.org" and password "Password123!"
    And I upload a valid PDF CV "my_cv.pdf"
    Then the response should contain "Uploaded private CV"
    When I toggle save on the first job
    And I apply to the first job with cover note "Excited to contribute"
    Then the response should contain "Application submitted"
    When I apply to the first job with cover note "Duplicate attempt"
    Then the response should contain "already applied"

  Scenario: Story 17, 18, 19 - Search, combinable filters, sort and pagination keep filters
    Given an open job "AI Research Intern" by "Kathmandu Labs" in "Kathmandu" requiring "PyTorch"
    When I visit "/jobs?q=PyTorch&location=Kathmandu&type=Full-time&sort=newest"
    Then the response should contain "AI Research Intern"
