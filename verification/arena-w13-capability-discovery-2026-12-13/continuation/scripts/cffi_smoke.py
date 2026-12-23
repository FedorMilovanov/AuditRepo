#!/usr/bin/env python3
import cffi
ffi = cffi.FFI()
ffi.cdef('int abs(int);')
lib = ffi.dlopen(None)
print({'status':'VERIFIED_SESSION_SPECIFIC','cffi':cffi.__version__,'abs(-42)':lib.abs(-42)})
