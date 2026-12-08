import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
import java.util.concurrent.locks.*;

public class Unit06Example1 {
    public static void main(String[] args) throws Exception {
        Semaphore permits = new Semaphore(3);
        permits.acquire();
        try {
            System.out.println(permits.availablePermits());
        } finally {
            permits.release();
        }
        System.out.println(permits.availablePermits());
    }
}
