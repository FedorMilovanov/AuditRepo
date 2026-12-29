#!/usr/bin/env python3
"""Emit a minimal Java 8 class with main() that prints w13-java-ok.

No javac/jshell in jdk4py's runtime subset; this reproducible bytecode
generator makes an executable class for a java -cp smoke test.
"""
import os
import struct
from pathlib import Path

WORK = Path(os.environ.get("WORK", "/tmp/arena-w13-cont"))

class CP:
    def __init__(self):
        self.entries = []
    def _add(self, *parts):
        self.entries.append(parts)
        return len(self.entries)
    def utf8(self, s):
        b = s.encode("utf-8")
        return self._add(1, struct.pack(">H", len(b)), b)
    def class_(self, name):
        return self._add(7, struct.pack(">H", self.utf8(name)))
    def nameandtype(self, name, desc):
        return self._add(12, struct.pack(">HH", self.utf8(name), self.utf8(desc)))
    def methodref(self, cls, name, desc):
        return self._add(10, struct.pack(">HH", self.class_(cls), self.nameandtype(name, desc)))
    def fieldref(self, cls, name, desc):
        return self._add(9, struct.pack(">HH", self.class_(cls), self.nameandtype(name, desc)))
    def string(self, s):
        return self._add(8, struct.pack(">H", self.utf8(s)))
    def bytes(self):
        out = struct.pack(">H", len(self.entries) + 1)
        for e in self.entries:
            out += bytes([e[0]]) + b"".join(e[1:])
        return out

cp = CP()
code = cp.utf8("Code")
main_name = cp.utf8("main")
main_desc = cp.utf8("([Ljava/lang/String;)V")
init_name = cp.utf8("<init>")
void_desc = cp.utf8("()V")
source_name = cp.utf8("SourceFile")
source_file = cp.utf8("W13.java")
init_ref = cp.methodref("java/lang/Object", "<init>", "()V")
out_ref = cp.fieldref("java/lang/System", "out", "Ljava/io/PrintStream;")
println_ref = cp.methodref("java/io/PrintStream", "println", "(Ljava/lang/String;)V")
hello = cp.string("w13-java-ok")
this_class = cp.class_("W13")
super_class = cp.class_("java/lang/Object")

def code_attr(code_bytes, max_stack, max_locals):
    payload = struct.pack(">HHI", max_stack, max_locals, len(code_bytes)) + code_bytes + struct.pack(">HH", 0, 0)
    return struct.pack(">HI", code, len(payload)) + payload

init_code = b"\x2a" + b"\xb7" + struct.pack(">H", init_ref) + b"\xb1"
main_code = (b"\xb2" + struct.pack(">H", out_ref) + b"\x12" + bytes([hello]) +
             b"\xb6" + struct.pack(">H", println_ref) + b"\xb1")
init_method = struct.pack(">HHHH", 0x0001, init_name, void_desc, 1) + code_attr(init_code, 1, 1)
main_method = struct.pack(">HHHH", 0x0009, main_name, main_desc, 1) + code_attr(main_code, 2, 1)
source_attr = struct.pack(">HIH", source_name, 2, source_file)
out = (b"\xca\xfe\xba\xbe" + struct.pack(">HH", 0, 52) + cp.bytes() +
       struct.pack(">HHH", 0x0021, this_class, super_class) +
       struct.pack(">HH", 0, 0) + struct.pack(">H", 2) + init_method + main_method +
       struct.pack(">H", 1) + source_attr)
p = WORK / "java" / "W13.class"
p.parent.mkdir(parents=True, exist_ok=True)
p.write_bytes(out)
print(p, len(out))
