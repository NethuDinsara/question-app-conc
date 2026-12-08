import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
import java.util.concurrent.locks.*;

public class Unit15Example1 {
    public static void main(String[] args) throws Exception {
        Thread t = Thread.ofVirtual().start(() -> {
            System.out.println(Thread.currentThread().isVirtual());
        });
        t.join();
        try (var pool = Executors.newVirtualThreadPerTaskExecutor()) {
            Future<Integer> f = pool.submit(() -> 9 + 3);
            System.out.println(f.get());
        }
    }
}
