import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
import java.util.concurrent.locks.*;

public class Unit19Example2 {
    public static void main(String[] args) throws Exception {
        CountDownLatch gate = new CountDownLatch(1);
        AtomicBoolean ran = new AtomicBoolean(false);
        ExecutorService pool = Executors.newSingleThreadExecutor();
        try {
            Future<?> f = pool.submit(() -> { gate.await(); ran.set(true); return null; });
            if (ran.get()) throw new AssertionError("Gate did not hold");
            gate.countDown();
            f.get(2, TimeUnit.SECONDS);
            if (!ran.get()) throw new AssertionError("Did not run");
            System.out.println("Gate check passed");
        } finally { gate.countDown(); pool.shutdownNow(); }
    }
}
