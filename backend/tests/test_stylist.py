from types import SimpleNamespace as Item

from app.services.stylist import rule_based, valid

TOP = Item(category="top", price_paise=50000)
BOTTOM = Item(category="bottom", price_paise=90000)


def test_rules_respect_budget():
    assert rule_based([TOP, BOTTOM], 1000) == [TOP]


def test_bad_ai_picks_rejected():
    assert not valid([TOP, TOP], None)
    assert not valid([TOP, BOTTOM], 1000)
    assert valid([TOP, BOTTOM], 1500)
