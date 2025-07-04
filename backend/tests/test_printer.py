import threading
from backend.util.printer import CLIPrinter, StreamPrinter
from backend.util.see import GenEvent


def test_stream_text():

    printer = CLIPrinter()
    printer.achat("123")
    printer.achat("123456")

    printer.complete()


async def test_stream_printer():
    printer = StreamPrinter()
    threading.Thread(target=stream_generator, args={printer}).start()

    gen = printer.gen()

    assert await gen.__anext__() == GenEvent.MESSAGE('h')
    assert await gen.__anext__() == GenEvent.MESSAGE('e')
    assert await gen.__anext__() == GenEvent.MESSAGE('l')
    assert await gen.__anext__() == GenEvent.MESSAGE('l')
    assert await gen.__anext__() == GenEvent.MESSAGE('o')
    assert await gen.__anext__() == GenEvent.MESSAGE(' ')

    assert await gen.__anext__() == GenEvent.MESSAGE('w')
    assert await gen.__anext__() == GenEvent.MESSAGE('o')
    assert await gen.__anext__() == GenEvent.MESSAGE('r')
    assert await gen.__anext__() == GenEvent.MESSAGE('l')
    assert await gen.__anext__() == GenEvent.MESSAGE('d')


def stream_generator(printer: StreamPrinter):
    printer.chat("hello ")

    import time
    time.sleep(1)

    printer.chat("world")
