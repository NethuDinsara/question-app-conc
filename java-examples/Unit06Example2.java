import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
import java.util.concurrent.locks.*;

public class Unit06Example2 {
    public static void main(String[] args) throws Exception {
        Semaphore slots = new Semaphore(1);
        boolean first = slots.tryAcquire();
        boolean second = slots.tryAcquire();
        System.out.println(first + " " + second);
        if (first) slots.release();
        if (second) slots.release();
        System.out.println(slots.availablePermits());
    }
}
