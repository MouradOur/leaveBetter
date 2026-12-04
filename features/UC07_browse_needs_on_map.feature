Feature: UC7 Browse needs on map
  As a Volunteer
  I want to browse verified aid needs on an interactive map
  So that I can find a need I can help with

  Background:
    Given the Volunteer is registered and logged in

  @uc7-feature
  Scenario: Basic flow - only verified and in-progress needs appear as pins
    Given the need "Main well pump is broken" has the status "Verified"
    And the need "Roof damaged" has the status "In Progress"
    And the need "Notebooks and pens" has the status "Pending Review"
    And the need "Fake Report Sample" has the status "Rejected"
    And the need "School supplies" has the status "Resolved"
    When the Volunteer opens the map page
    Then the map shows a pin for the need "Main well pump is broken"
    And the map shows a pin for the need "Roof damaged"
    And the map shows no pin for the need "Notebooks and pens"
    And the map shows no pin for the need "Fake Report Sample"
    And the map shows no pin for the need "School supplies"

  @uc7-feature
  Scenario Outline: Basic flow - pins are color-coded
    Given the need "<description>" has the status "<status>"
    And the need "<description>" has the category "<category>", the urgency "<urgency>" and the location "<location>"
    When the Volunteer opens the map page
    Then the pin of the need "<description>" is "<color>"

    Examples: Pin colors
      | description              | status      | category     | urgency  | location       | color  |
      | Main well pump is broken | Verified    | Water        | Critical | Village center | red    |
      | Notebooks and pens       | Verified    | Education    | Medium   | Primary school | yellow |
      | Roof damaged             | In Progress | Construction | Medium   | Old town       | green  |
      | School wall paint        | Verified    | Construction | Low      | School         | blue   |

  @uc7-feature
  Scenario: Basic flow - search by keyword updates the pins
    Given the need "Main well pump is broken" has the status "Verified"
    And the need "Main well pump is broken" has the category "Water", the urgency "Critical" and the location "Village center"
    And the need "Notebooks and pens" has the status "Verified"
    And the need "Notebooks and pens" has the category "Education", the urgency "Medium" and the location "Primary school"
    When the Volunteer opens the map page
    And the Volunteer searches for "well"
    Then the map shows a pin for the need "Main well pump is broken"
    And the map shows no pin for the need "Notebooks and pens"

  @uc7-feature
  Scenario: Basic flow - filters by urgency and category update the pins
    Given the need "Main well pump is broken" has the status "Verified"
    And the need "Main well pump is broken" has the category "Water", the urgency "Critical" and the location "Village center"
    And the need "Roof damaged" has the status "Verified"
    And the need "Roof damaged" has the category "Construction", the urgency "Critical" and the location "Old town"
    And the need "Notebooks and pens" has the status "Verified"
    And the need "Notebooks and pens" has the category "Education", the urgency "Medium" and the location "Primary school"
    When the Volunteer opens the map page
    And the Volunteer filters by the urgency "Critical"
    Then the map shows a pin for the need "Main well pump is broken"
    And the map shows a pin for the need "Roof damaged"
    And the map shows no pin for the need "Notebooks and pens"
    When the Volunteer filters by the category "Water"
    Then the map shows a pin for the need "Main well pump is broken"
    And the map shows no pin for the need "Roof damaged"

  @uc7-feature
  Scenario: Basic flow - selecting a pin shows the detail card
    Given the need "Main well pump is broken" has the status "Verified"
    And the need "Main well pump is broken" has the category "Water", the urgency "Critical" and the location "Village center"
    When the Volunteer opens the map page
    And the Volunteer selects the pin of the need "Main well pump is broken"
    Then the detail card shows the category "Water", the urgency "Critical" and the status "Verified"
    And the detail card shows the location "Village center" and the description "Main well pump is broken"

  @uc7-feature
  Scenario: Basic flow - the detail card warns about a need under review
    Given the need "Roof damaged" has the status "Verified"
    And the need "Roof damaged" has the category "Construction", the urgency "Medium" and the location "Old town"
    And the need "Roof damaged" carries the "Under review" marker
    When the Volunteer opens the map page
    And the Volunteer selects the pin of the need "Roof damaged"
    Then the detail card shows the "Under review" warning marker
    And the marker is shown as an icon with text, not only as a color

  @uc7-feature
  Scenario: Basic flow - the Volunteer chooses to offer help
    Given the need "Main well pump is broken" has the status "Verified"
    And the need "Main well pump is broken" has the category "Water", the urgency "Critical" and the location "Village center"
    When the Volunteer opens the map page
    And the Volunteer selects the pin of the need "Main well pump is broken"
    And the Volunteer selects "Offer help"
    Then the flow continues with UC9 "Offer aid commitment" for the need "Main well pump is broken"

  @uc7-feature
  Scenario: Basic flow - the Volunteer closes the detail card without offering help
    Given the need "Main well pump is broken" has the status "Verified"
    And the need "Main well pump is broken" has the category "Water", the urgency "Critical" and the location "Village center"
    When the Volunteer opens the map page
    And the Volunteer selects the pin of the need "Main well pump is broken"
    And the Volunteer closes the detail card
    Then the map view is displayed
    And the map shows a pin for the need "Main well pump is broken"

  @uc7-feature
  Scenario: A1 - No needs match the search, then the search is reset
    Given the need "Main well pump is broken" has the status "Verified"
    And the need "Main well pump is broken" has the category "Water", the urgency "Critical" and the location "Village center"
    When the Volunteer opens the map page
    And the Volunteer searches for "hospital"
    Then the map shows no pins
    And the system informs the Volunteer that no matching needs were found
    When the Volunteer resets the search and filters
    Then the map shows a pin for the need "Main well pump is broken"

  @uc7-feature
  Scenario: A2 - Map service unavailable
    Given the need "Main well pump is broken" has the status "Verified"
    And the map service is unavailable
    When the Volunteer opens the map page
    Then the system informs the Volunteer that the map is temporarily unavailable and offers a retry
    And the map shows no pins

  @uc7-feature
  Scenario: A3 - Volunteer flags the report
    Given the need "Roof damaged" has the status "Verified"
    And the need "Roof damaged" has the category "Construction", the urgency "Medium" and the location "Old town"
    When the Volunteer opens the map page
    And the Volunteer selects the pin of the need "Roof damaged"
    And the Volunteer selects "Flag"
    Then the flow continues with UC6 "Flag a report" for the need "Roof damaged"

  # Special requirement "100 markers within 2 seconds": the fake app cannot measure
  # real load time, so this checks that all 100 markers are shown. Add the timing
  # check when the real map exists.
  @uc7-feature
  Scenario: Special requirement - up to 100 markers are displayed
    Given 100 verified needs exist
    When the Volunteer opens the map page
    Then the map shows 100 pins