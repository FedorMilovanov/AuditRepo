#define PY_SSIZE_T_CLEAN
#include <Python.h>

static PyObject *w13_add(PyObject *self, PyObject *args) {
    (void)self;
    int a, b;
    if (!PyArg_ParseTuple(args, "ii", &a, &b)) return NULL;
    return PyLong_FromLong(a + b);
}

static PyMethodDef W13Methods[] = {
    {"add", w13_add, METH_VARARGS, "Return the sum of two C ints."},
    {NULL, NULL, 0, NULL}
};

static struct PyModuleDef w13module = {
    PyModuleDef_HEAD_INIT, "w13_cext", "W13 CPython C extension recovery smoke.", -1, W13Methods,
    NULL, NULL, NULL, NULL
};

PyMODINIT_FUNC PyInit_w13_cext(void) {
    return PyModule_Create(&w13module);
}
