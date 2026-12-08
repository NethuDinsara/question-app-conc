import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
import java.util.concurrent.locks.*;

public class Unit14Example2 {
    public static void main(String[] args) throws Exception {
        ExecutorService pool = Executors.newSingleThreadExecutor();
        try {
            CompletionService<String> service = new ExecutorCompletionService<>(pool);
            service.submit(() -> "example");
            Future<String> completed = service.take();
            System.out.println(completed.get());
            System.out.println(completed.isDone());
        } finally { pool.shutdown(); }
    }
}
