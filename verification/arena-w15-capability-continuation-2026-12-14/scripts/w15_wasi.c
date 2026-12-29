#include <stdio.h>
#include <string.h>

int main(void) {
    char buf[128];
    if (!fgets(buf, sizeof(buf), stdin)) return 1;
    buf[strcspn(buf, "\r\n")] = '\0';
    fprintf(stdout, "wasi-read=%s\n", buf);
    return 0;
}
