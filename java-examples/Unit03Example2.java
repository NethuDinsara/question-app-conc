import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
import java.util.concurrent.locks.*;

public class Unit03Example2 {
    public static void main(String[] args) throws Exception {
        Object monitor = new Object();
        long start = System.nanoTime();
        synchronized (monitor) {
            monitor.wait(20); // a demonstration, not a predicate protocol
        }
        System.out.println(System.nanoTime() - start >= 0);
    }
}
