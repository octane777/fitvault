from app.check_links import next_state


def test_broken_only_after_three_misses():
    assert next_state("active", 1, 404, "") == ("active", 2)
    assert next_state("active", 2, 404, "") == ("broken", 3)


def test_timeout_changes_nothing():
    assert next_state("active", 1, None, "") == ("active", 1)
