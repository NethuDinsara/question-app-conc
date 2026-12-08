import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
import java.util.concurrent.locks.*;

public class Unit19Example1 {
    public static void main(String[] args) throws Exception {
        AtomicInteger total = new AtomicInteger();
        ExecutorService pool = Executors.newFixedThreadPool(2);
        try {
            Future<?> a = pool.submit(() -> total.addAndGet(5));
            Future<?> b = pool.submit(() -> total.addAndGet(7));
            a.get(2, TimeUnit.SECONDS);
            b.get(2, TimeUnit.SECONDS);
            if (total.get() != 12) throw new AssertionError("Wrong total");
            System.out.println("Check passed");
        } finally { pool.shutdownNow(); }
    }
}
