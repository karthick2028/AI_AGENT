import PyPDF2, traceback, sys

try:
    with open('test.pdf', 'rb') as f:
        r = PyPDF2.PdfReader(f)
        print('pages:', len(r.pages))
        print('text:', repr(r.pages[0].extract_text()))
except Exception as e:
    traceback.print_exc()
    sys.exit(1)
