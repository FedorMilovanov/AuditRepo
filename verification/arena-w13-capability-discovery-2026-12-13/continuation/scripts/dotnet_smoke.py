#!/usr/bin/env python3
import clr_loader, pythonnet
print('clr_loader', clr_loader.__file__)
print('pythonnet', pythonnet.__file__)
try:
    from pythonnet import load
    load('coreclr')
    import clr
    print({'status':'VERIFIED_SESSION_SPECIFIC','coreclr':'loaded'})
except Exception as e:
    print({'status':'PARTIAL','errorType':type(e).__name__,'error':str(e)[:300]})
