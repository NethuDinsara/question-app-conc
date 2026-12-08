import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
import java.util.concurrent.locks.*;

public class Unit18Example1 {
    public static void main(String[] args) throws Exception {
        ReentrantLock lock = new ReentrantLock();
        lock.lock();
        try {
            lock.lock();
            try { System.out.println(lock.getHoldCount()); }
            finally { lock.unlock(); }
            System.out.println(lock.getHoldCount());
        } finally { lock.unlock(); }
        System.out.println(lock.isLocked());
    }
}
