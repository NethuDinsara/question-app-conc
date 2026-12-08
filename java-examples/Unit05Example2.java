import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
import java.util.concurrent.locks.*;

public class Unit05Example2 {
    public static void main(String[] args) throws Exception {
        ReentrantLock lock = new ReentrantLock();
        Condition event = lock.newCondition();
        lock.lockInterruptibly();
        try {
            long remaining = TimeUnit.MILLISECONDS.toNanos(15);
            // No signal is sent; loop to tolerate spurious wakeups.
            while (remaining > 0) remaining = event.awaitNanos(remaining);
            System.out.println("Wait budget expired");
        } finally { lock.unlock(); }
    }
}
