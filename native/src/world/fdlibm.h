// sin, cos, atan and atan2 computed the way V8 computes Math.sin/cos/atan/atan2,
// so the port reproduces the original exactly. They come from The Current's
// deterministic maths kit (src/current/dmath.h, synced from the engine).
#pragma once

#include "../current/dmath.h"

namespace sentinel {
namespace fdlibm = current::dmath;
}
