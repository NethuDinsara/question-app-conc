import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
import java.util.concurrent.locks.*;

public class Unit17Example1 {
    public static void main(String[] args) throws Exception {
        long budget = TimeUnit.MILLISECONDS.toNanos(250);
        long start = System.nanoTime();
        Thread.sleep(10);
        long elapsed = System.nanoTime() - start;
        long left = Math.max(0L, budget - elapsed);
        System.out.println("Budget ns: " + budget);
        System.out.println("Remaining nonnegative: " + (left >= 0));
    }
}
