from behave import given, when, then

VISIBLE_STATUSES = ("Verified", "In Progress")      # visibility rule of UC7


# ---------- helpers (the tiny fake "app") ----------

def _map_need(context, description):
    need = context.needs[description]
    need.setdefault("category", None)
    need.setdefault("urgency", None)
    need.setdefault("location", None)
    need.setdefault("under_review", False)
    return need


def _state(context):
    if not hasattr(context, "map_state"):
        context.map_state = {
            "opened": False, "keyword": "", "category": None, "urgency": None,
            "pins": [], "message": None, "retry_offered": False,
            "selected": None, "card_open": False, "next": None,
            "map_displayed": False,
        }
    return context.map_state


def _color(need):
    if need["status"] == "In Progress":
        return "green"
    if need["urgency"] == "Critical":
        return "red"
    if need["urgency"] == "Medium":
        return "yellow"
    if need["urgency"] == "Low":
        return "blue"
    return "grey"         # not defined in UC7 (e.g. low urgency)


def _refresh(context):
    """Steps 2, 3 and 5: load the needs and compute which pins the map shows."""
    st = _state(context)
    if not st["opened"]:
        return
    if not getattr(context, "map_available", True):          # A2
        st.update(pins=[], message="Map temporarily unavailable", retry_offered=True)
        return
    keyword = st["keyword"].lower()
    pins = []
    for description in context.needs:
        need = _map_need(context, description)
        if need["status"] not in VISIBLE_STATUSES:
            continue
        if keyword:
            text = " ".join(str(x) for x in (description, need["category"], need["location"]))
            if keyword not in text.lower():
                continue
        if st["category"] and need["category"] != st["category"]:
            continue
        if st["urgency"] and need["urgency"] != st["urgency"]:
            continue
        pins.append(description)
    st["pins"] = pins
    st["message"] = None if pins else "No matching needs found"   # A1


def _card(context):
    st = _state(context)
    assert st["card_open"], "No detail card is open"
    need = _map_need(context, st["selected"])
    return {
        "description": st["selected"],
        "category": need["category"],
        "urgency": need["urgency"],
        "status": need["status"],
        "location": need["location"],
        "marker_text": "Under review" if need["under_review"] else None,
        "marker_icon": need["under_review"],
    }


# ---------- Given ----------

@given('the need "{description}" has the category "{category}", the urgency "{urgency}" and the location "{location}"')
def step_need_details(context, description, category, urgency, location):
    need = _map_need(context, description)
    need["category"] = category
    need["urgency"] = urgency
    need["location"] = location


@given('{count:d} verified needs exist')
def step_many_needs(context, count):
    for i in range(1, count + 1):
        context.needs[f"Need {i}"] = {
            "status": "Verified", "reason": None, "published": True, "notified": None,
            "category": "Food", "urgency": "Medium", "location": "Town",
        }


@given('the map service is unavailable')
def step_map_unavailable(context):
    context.map_available = False


# ---------- When ----------

@when('the Volunteer opens the map page')
def step_open_map(context):
    st = _state(context)
    st["opened"] = True
    st["map_displayed"] = True
    _refresh(context)


@when('the Volunteer searches for "{keyword}"')
def step_search(context, keyword):
    _state(context)["keyword"] = keyword
    _refresh(context)


@when('the Volunteer filters by the category "{category}"')
def step_filter_category(context, category):
    _state(context)["category"] = category
    _refresh(context)


@when('the Volunteer filters by the urgency "{urgency}"')
def step_filter_urgency(context, urgency):
    _state(context)["urgency"] = urgency
    _refresh(context)


@when('the Volunteer resets the search and filters')
def step_reset(context):
    st = _state(context)
    st.update(keyword="", category=None, urgency=None)
    _refresh(context)


@when('the Volunteer selects the pin of the need "{description}"')
def step_select_pin(context, description):
    st = _state(context)
    assert description in st["pins"], f"No pin for '{description}' on the map"
    st["selected"] = description
    st["card_open"] = True
    st["map_displayed"] = True


@when('the Volunteer selects "Offer help"')
def step_offer_help(context):
    st = _state(context)
    assert st["card_open"], "No detail card is open"
    st["next"] = ("UC9", st["selected"])
    st["card_open"] = False


@when('the Volunteer selects "Flag"')
def step_flag(context):
    st = _state(context)
    assert st["card_open"], "No detail card is open"
    st["next"] = ("UC6", st["selected"])
    st["card_open"] = False


@when('the Volunteer closes the detail card')
def step_close_card(context):
    st = _state(context)
    assert st["card_open"], "No detail card is open"
    st["card_open"] = False
    st["map_displayed"] = True


# ---------- Then ----------

@then('the map shows a pin for the need "{description}"')
def step_pin_shown(context, description):
    assert description in _state(context)["pins"], f"No pin for '{description}'"


@then('the map shows no pin for the need "{description}"')
def step_pin_not_shown(context, description):
    assert description not in _state(context)["pins"], f"Unexpected pin for '{description}'"


@then('the map shows {count:d} pins')
def step_pin_count(context, count):
    actual = len(_state(context)["pins"])
    assert actual == count, f"Expected {count} pins, found {actual}"


@then('the map shows no pins')
def step_no_pins(context):
    assert _state(context)["pins"] == []


@then('the pin of the need "{description}" is "{color}"')
def step_pin_color(context, description, color):
    assert description in _state(context)["pins"], f"No pin for '{description}'"
    assert _color(_map_need(context, description)) == color


@then('the system informs the Volunteer that no matching needs were found')
def step_no_matches_message(context):
    assert _state(context)["message"] == "No matching needs found"


@then('the system informs the Volunteer that the map is temporarily unavailable and offers a retry')
def step_map_error(context):
    st = _state(context)
    assert st["message"] == "Map temporarily unavailable"
    assert st["retry_offered"]


@then('the detail card shows the category "{category}", the urgency "{urgency}" and the status "{status}"')
def step_card_category_urgency_status(context, category, urgency, status):
    card = _card(context)
    assert (card["category"], card["urgency"], card["status"]) == (category, urgency, status)


@then('the detail card shows the location "{location}" and the description "{description}"')
def step_card_location_description(context, location, description):
    card = _card(context)
    assert (card["location"], card["description"]) == (location, description)


@then('the detail card shows the "Under review" warning marker')
def step_card_marker(context):
    assert _card(context)["marker_text"] == "Under review"


@then('the marker is shown as an icon with text, not only as a color')
def step_marker_icon_and_text(context):
    card = _card(context)
    assert card["marker_icon"] and card["marker_text"]


@then('the flow continues with UC9 "Offer aid commitment" for the need "{description}"')
def step_continues_uc9(context, description):
    assert _state(context)["next"] == ("UC9", description)


@then('the flow continues with UC6 "Flag a report" for the need "{description}"')
def step_continues_uc6(context, description):
    assert _state(context)["next"] == ("UC6", description)


@then('the map view is displayed')
def step_map_view(context):
    st = _state(context)
    assert st["map_displayed"] and not st["card_open"]