import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
import java.util.concurrent.locks.*;

public class Unit10Example1 {
    public static void main(String[] args) throws Exception {
        Exchanger<String> ex = new Exchanger<>();
        ExecutorService pool = Executors.newFixedThreadPool(2);
        try {
            Future<String> a = pool.submit(() -> ex.exchange("red"));
            Future<String> b = pool.submit(() -> ex.exchange("blue"));
            System.out.println(a.get());
            System.out.println(b.get());
        } finally { pool.shutdownNow(); }
    }
}
