import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
import java.util.concurrent.locks.*;

public class Unit14Example1 {
    public static void main(String[] args) throws Exception {
        ExecutorService pool = Executors.newFixedThreadPool(2);
        try {
            Callable<Integer> task = () -> 6 * 7;
            Future<Integer> future = pool.submit(task);
            System.out.println(future.get());
        } finally {
            pool.shutdown();
        }
    }
}
