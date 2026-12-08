import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
import java.util.concurrent.locks.*;

public class Unit08Example2 {
    public static void main(String[] args) throws Exception {
        CyclicBarrier barrier = new CyclicBarrier(2);
        ExecutorService pool = Executors.newFixedThreadPool(2);
        try {
            Callable<Integer> task = () -> barrier.await() + barrier.await();
            Future<Integer> x = pool.submit(task);
            Future<Integer> y = pool.submit(task);
            System.out.println(x.get() + y.get());
        } finally { pool.shutdownNow(); }
    }
}
