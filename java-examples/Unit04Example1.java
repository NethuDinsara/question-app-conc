import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
import java.util.concurrent.locks.*;

public class Unit04Example1 {
    public static void main(String[] args) throws Exception {
        ReentrantLock lock = new ReentrantLock();
        if (lock.tryLock()) {
            try {
                System.out.println("Protected operation");
            } finally {
                lock.unlock();
            }
        } else {
            System.out.println("Busy");
        }
    }
}
