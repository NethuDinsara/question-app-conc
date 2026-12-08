import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
import java.util.concurrent.locks.*;

public class Unit11Example2 {
    public static void main(String[] args) throws Exception {
        BlockingQueue<Integer> q = new ArrayBlockingQueue<>(1);
        q.put(10);
        System.out.println(q.offer(20, 10, TimeUnit.MILLISECONDS));
        System.out.println(q.take());
        System.out.println(q.poll(10, TimeUnit.MILLISECONDS));
    }
}
