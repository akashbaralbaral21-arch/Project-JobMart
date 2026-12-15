Feature: Explainable 5-Dimension Matching, Semantic Credit, and Skill Guidance (Stories 21 to 25)

  Scenario: Story 21, 22, 23, 24, 25 - Match score breakdown, notifications, and skill guidance
    Given an open job "ML Engineer" by "AI Works" in "Kathmandu" requiring "Python, PyTorch, Docker"
    And a verified "seeker" user "ml@nepal.org" with password "Password123!"
    When I log in with email "ml@nepal.org" and password "Password123!"
    And I save my seeker profile in "Kathmandu" with 1 year experience and "Bachelors"
    And I add skill "Python" at level "Intermediate"
    And I request the match API for the first job in "hybrid" mode
    Then the JSON match response should return a total between 0 and 100
    When I visit "/seeker/guidance"
    Then the response should contain "PyTorch"
