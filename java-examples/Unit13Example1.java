import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
import java.util.concurrent.locks.*;

public class Unit13Example1 {
    public static void main(String[] args) throws Exception {
        AtomicInteger score = new AtomicInteger(10);
        System.out.println(score.getAndAdd(3));
        System.out.println(score.incrementAndGet());
        System.out.println(score.compareAndSet(14, 20));
        System.out.println(score.get());
    }
}
