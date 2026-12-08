import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
import java.util.concurrent.locks.*;

public class Unit08Example1 {
    public static void main(String[] args) throws Exception {
        CyclicBarrier barrier = new CyclicBarrier(2,
            () -> System.out.println("Both arrived"));
        ExecutorService pool = Executors.newFixedThreadPool(2);
        try {
            Future<Integer> a = pool.submit(() -> barrier.await());
            Future<Integer> b = pool.submit(() -> barrier.await());
            System.out.println(a.get() + b.get());
        } finally { pool.shutdownNow(); }
    }
}
