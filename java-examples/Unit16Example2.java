import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
import java.util.concurrent.locks.*;

public class Unit16Example2 {
    public static void main(String[] args) throws Exception {
        ExecutorService pool = Executors.newSingleThreadExecutor();
        try {
            Future<?> f = pool.submit(() -> { throw new IllegalArgumentException("bad input"); });
            try { f.get(); }
            catch (ExecutionException e) {
                System.out.println(e.getCause().getClass().getSimpleName());
            }
        } finally { pool.shutdown(); }
    }
}
