from backend.util.template import parse


def test_parse():

    t1 = "Hello {{name}}"

    r = parse(t1, {"name": "World"})

    assert "Hello World" == r
