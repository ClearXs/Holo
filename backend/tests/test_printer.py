
from backend.util.printer import CommandPrinter


def test_stream_text():

    printer = CommandPrinter()
    printer.achat("123")
    printer.achat("123456")

    printer.complete()
