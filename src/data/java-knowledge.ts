export type JavaKnowledgeDomain =
  | "Spring Boot"
  | "Redis"
  | "Jenkins"
  | "MySQL"
  | "数据库索引"
  | "MQ"
  | "Docker"
  | "Java 基础"
  | "计算机网络"
  | "操作系统";

export const JAVA_KNOWLEDGE_DOMAINS: readonly JavaKnowledgeDomain[] = [
  "Spring Boot",
  "Redis",
  "Jenkins",
  "MySQL",
  "数据库索引",
  "MQ",
  "Docker",
  "Java 基础",
  "计算机网络",
  "操作系统",
];

export interface JavaKnowledgeCardSpec {
  id: string;
  domain: JavaKnowledgeDomain;
  title: string;
  frequency: "高频必考" | "核心进阶" | "架构实战";
  /** Concise core principle summary */
  corePrinciple: string;
  /** Structured key points / production takeaways */
  keyPoints: string[];
  /** Common pitfalls / production gotchas */
  pitfall: string;
  /** Interview Q&A pairs */
  interviewQAs: Array<{ q: string; a: string }>;
  tags: string[];
}

export const JAVA_KNOWLEDGE_BANK: readonly JavaKnowledgeCardSpec[] = [
  // ==================== 1. Spring Boot (5) ====================
  {
    id: "sb-autoconfig",
    domain: "Spring Boot",
    title: "Spring Boot 自动装配底层原理与 Starter 机制",
    frequency: "高频必考",
    corePrinciple:
      "@SpringBootApplication 组合了 @EnableAutoConfiguration，通过 AutoConfigurationImportSelector 读取 classpath 下 META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports（Spring Boot 2.7 前为 spring.factories），结合 @ConditionalOnClass / @ConditionalOnMissingBean 按需过滤并注册 Bean。",
    keyPoints: [
      "Spring Boot 3.x 已彻底移除 spring.factories 自动装配加载方式，统一采用 AutoConfiguration.imports。",
      "条件注解按条件顺序评估（@ConditionalOnClass -> @ConditionalOnBean -> @ConditionalOnProperty -> @ConditionalOnMissingBean），允许业务自定义 Bean 覆盖默认实现。",
      "自定义 Starter 命名规范：官方为 spring-boot-starter-xxx，第三方推荐 xxx-spring-boot-starter，拆分 autoconfigure 与 starter 两个模块。",
    ],
    pitfall:
      "在配置类中使用 @ConditionalOnBean 时若加载顺序晚于目标 Bean 未注册会导致误判，应使用 @AutoConfigureAfter 或将自定义 Bean 放在用户配置扫描阶段。",
    interviewQAs: [
      {
        q: "为什么在 pom.xml 引入 spring-boot-starter-web 就能直接启动内嵌 Tomcat？",
        a: "Starter 传递引入了 tomcat-embed-core 和 Spring MVC 依赖，ServletWebServerFactoryAutoConfiguration 检测到 Servlet 与 Tomcat 类存在（@ConditionalOnClass）后自动注册 TomcatServletWebServerFactory，并在容器 refresh() 的 onRefresh() 阶段创建并启动内嵌 Tomcat。",
      },
      {
        q: "如何排查某个自动配置类为什么生效或未生效？",
        a: "启动时添加 --debug 参数或配置 debug=true，控制台会打印 ConditionEvaluationReport，清晰列出 Positive matches（生效）与 Negative matches（未匹配的具体条件原因）。",
      },
    ],
    tags: ["自动装配", "Starter", "Conditional"],
  },
  {
    id: "sb-bean-lifecycle",
    domain: "Spring Boot",
    title: "Spring Bean 生命周期与三级缓存解决循环依赖",
    frequency: "高频必考",
    corePrinciple:
      "Bean 历经实例化（反射创建半成品）→ 属性填充（populateBean）→ Aware 接口回调 → BeanPostProcessor.before → InitializingBean/@PostConstruct → BeanPostProcessor.after（AOP 代理在此生成）→ 销毁。三级缓存通过 ObjectFactory 延迟暴露早期代理引用来打破 Setter/字段注入的循环依赖。",
    keyPoints: [
      "一级缓存 singletonObjects 存成品 Bean；二级缓存 earlySingletonObjects 存已触发 AOP 或提前暴露的半成品；三级缓存 singletonFactories 存 Lambda 工厂。",
      "为何不能只用两级缓存？如果只用二级缓存，需要在实例化后立刻为所有 Bean 创建代理，破坏了 Spring「在初始化完成后由 BeanPostProcessor 生成代理」的生命周期规范。",
      "构造器注入循环依赖无法通过三级缓存解决（对象尚未实例化），可改为 Setter 注入或加 @Lazy 延迟代理解决；Prototype 作用域同样不支持循环依赖。",
    ],
    pitfall:
      "Spring Boot 2.6+ 默认禁止循环依赖（spring.main.allow-circular-references=false），生产项目应通过拆分领域服务或事件解耦消除循环依赖，而非盲目开启兼容开关。",
    interviewQAs: [
      {
        q: "@Async 注解的 Bean 发生循环依赖为什么经常启动报错？",
        a: "AsyncAnnotationBeanPostProcessor 创建异步代理的时机在初始化后，不走 SmartInstantiationAwareBeanPostProcessor.getEarlyBeanReference，导致早期暴露的原始对象与最终代理对象不一致，触发 BeanCurrentlyInCreationException。",
      },
    ],
    tags: ["Bean生命周期", "三级缓存", "循环依赖"],
  },
  {
    id: "sb-transactional",
    domain: "Spring Boot",
    title: "@Transactional 事务传播行为与 7 大失效场景",
    frequency: "高频必考",
    corePrinciple:
      "声明式事务基于 AOP 动态代理在目标方法前后拦截执行 TransactionInterceptor（获取数据库连接、关闭 autoCommit、异常回滚、正常提交）。默认仅对 RuntimeException 和 Error 回滚，受检异常（Checked Exception）不会回滚。",
    keyPoints: [
      "常用传播机制：REQUIRED（默认，加入当前或新建）、REQUIRES_NEW（挂起外部事务独立提交，适合审计日志）、NESTED（基于 Savepoint 嵌套回滚）。",
      "常见失效场景：①同类内部自调用（this.method() 绕过代理）；②非 public 方法；③异常被 try-catch 吞掉未抛出；④抛出了受检异常且未指定 rollbackFor = Exception.class；⑤数据库引擎为 MyISAM；⑥新开子线程异步执行（ThreadLocal 连接不共享）。",
      "长事务大忌：切勿在 @Transactional 内做远程 HTTP/RPC 调用或复杂计算，会长时间占用数据库连接池与 InnoDB 行锁，推荐使用 TransactionTemplate 编程式缩小事务粒度。",
    ],
    pitfall:
      "同类自调用可通过注入自身代理（或拆分为独立 Service、使用 AopContext.currentProxy()）解决；生产强烈建议显式声明 rollbackFor = Exception.class。",
    interviewQAs: [
      {
        q: "REQUIRES_NEW 和 NESTED 的核心区别是什么？",
        a: "REQUIRES_NEW 会开启独立的新连接与独立事务，内层提交后即使外层回滚，内层也不会回滚；NESTED 共用外层连接通过 JDBC Savepoint 实现，内层回滚不影响外层，但外层回滚会连带回滚内层。",
      },
    ],
    tags: ["事务失效", "传播机制", "AOP"],
  },
  {
    id: "sb-mvc-flow",
    domain: "Spring Boot",
    title: "Spring MVC 请求处理全流程与 Filter / Interceptor 区别",
    frequency: "核心进阶",
    corePrinciple:
      "HTTP 请求先经 Servlet Filter 链进入 DispatcherServlet.doDispatch()，依次由 HandlerMapping 定位 HandlerExecutionChain（含拦截器）→ HandlerAdapter 执行参数解析与 Controller 方法 → HttpMessageConverter 序列化返回值（@ResponseBody）→ 统一异常处理器 @RestControllerAdvice 兜底。",
    keyPoints: [
      "执行顺序：Tomcat Filter → DispatcherServlet → Interceptor.preHandle → AOP切面 → Controller → Interceptor.postHandle → 视图/消息转换 → Interceptor.afterCompletion → Filter 后置逻辑。",
      "Filter 属于 Servlet 规范，适合全局字符集、CORS、XSS 过滤与链路 TraceId 注入；Interceptor 属于 Spring 上下文，可拿到 HandlerMethod 注解与 Spring Bean，适合鉴权与接口限流。",
      "注意请求体 InputStream 只能读取一次，若在 Filter 中打印 JSON Body 需用 ContentCachingRequestWrapper 包装。",
    ],
    pitfall:
      "Interceptor.preHandle 返回 false 后不会触发 postHandle，但之前已成功执行的拦截器仍会倒序执行 afterCompletion，注意 ThreadLocal 清理务必放在 afterCompletion 或 Filter 的 finally 块中防内存泄漏。",
    interviewQAs: [
      {
        q: "@RestControllerAdvice 无法捕获 Filter 中抛出的异常怎么办？",
        a: "因为 Filter 执行在 DispatcherServlet 之前，@ExceptionHandler 鞭长莫及。可在 Filter 中注入 HandlerExceptionResolver 手动转发异常，或实现 Spring Boot 的 ErrorController 统一处理 /error。",
      },
    ],
    tags: ["SpringMVC", "Filter", "Interceptor"],
  },
  {
    id: "sb-aop-proxy",
    domain: "Spring Boot",
    title: "Spring AOP 底层：JDK 动态代理 vs CGLIB 字节码增强",
    frequency: "核心进阶",
    corePrinciple:
      "JDK 动态代理通过 java.lang.reflect.Proxy 在运行时生成实现目标接口的代理类（调用经 InvocationHandler.invoke）；CGLIB 通过 ASM 框架生成目标类的子类并重写非 final 方法（经 MethodInterceptor.intercept + FastClass 索引避免反射开销）。",
    keyPoints: [
      "Spring Boot 2.x/3.x 默认将 spring.aop.proxy-target-class 设为 true，即无论目标类是否实现接口，优先使用 CGLIB 代理（避免按实现类注入时因 JDK 代理报错）。",
      "JDK 17+ 下 JDK 动态代理反射性能已大幅优化，但 CGLIB 仍无法代理 final 类、final 方法与 private 方法。",
      "多切面执行顺序可通过 @Order（数值越小越先进入、越后退出，呈洋葱模型）严格编排。",
    ],
    pitfall:
      "若直接在代理对象上访问成员变量（非 getter），CGLIB 生成的子类字段值为 null，因为依赖注入是注入到 target 目标实例而非子类外壳中。",
    interviewQAs: [
      {
        q: "为什么 Spring AOP 在运行期织入而不像 AspectJ 在编译期织入？",
        a: "动态代理无需特殊编译器（ajc）和类加载器 Agent，零侵入且与 IoC 容器天然集成，覆盖 95% 方法级增强场景；仅当需要拦截构造方法、字段访问或私有方法时才需引入 AspectJ LTW/CTW。",
      },
    ],
    tags: ["AOP", "JDK代理", "CGLIB"],
  },

  // ==================== 2. Redis (5) ====================
  {
    id: "redis-datastructures",
    domain: "Redis",
    title: "Redis 核心数据结构底层编码：SDS、SkipList、Listpack",
    frequency: "高频必考",
    corePrinciple:
      "Redis 为每个逻辑类型（String/Hash/List/Set/ZSet）设计了多种紧凑底层编码，按元素数量和大小动态升级，以在内存占用与查询性能间取得最优平衡。",
    keyPoints: [
      "SDS（简单动态字符串）：记录 len 和 alloc，O(1) 取长度、杜绝缓冲区溢出、二进制安全（可存图片/序列化字节）、空间预分配减少 realloc。",
      "ZSet（有序集合）：元素少时用 Listpack（Redis 7.0 取代 Ziplist 彻底消除连锁更新隐患），超阈值转为「HashTable（O(1) 查分）+ SkipList 跳表（O(log n) 范围查询）」。",
      "Hash 表渐进式 Rehash：维护 ht[0]/ht[1] 两张表，每次读写顺带迁移一个桶，避免千万级 Key 一次性迁移阻塞主线程。",
    ],
    pitfall:
      "String 超过 44 字节时编码从 embstr 转为 raw（需两次内存分配），设计缓存 Key/Value 时应尽量精简，警惕 BigKey（单 String > 10KB 或集合元素 > 5000）引发主线程卡顿与网卡打满。",
    interviewQAs: [
      {
        q: "为什么 Redis ZSet 选择跳表（SkipList）而不是红黑树或 B+ 树？",
        a: "跳表实现简洁、插入删除无需复杂旋转平衡，且范围查询（ZRANGEBYSCORE）只需定位起点后沿最底层链表顺序遍历，缓存友好；与红黑树同样为 O(log n) 查询，且内存占用可通过晋升概率 p=0.25 灵活控制。",
      },
    ],
    tags: ["跳表", "SDS", "Listpack"],
  },
  {
    id: "redis-cache-problems",
    domain: "Redis",
    title: "缓存穿透、击穿、雪崩与多级防御体系",
    frequency: "高频必考",
    corePrinciple:
      "高并发场景下 Redis 异常流量会直接打垮 MySQL，需按成因精准治理：穿透（查根本不存在的数据）、击穿（单个热点 Key 过期瞬间高并发回源）、雪崩（大面积 Key 同时过期或 Redis 宕机）。",
    keyPoints: [
      "缓存穿透：①参数合法性校验；②缓存空对象（短 TTL，防占用过多内存）；③布隆过滤器（Redisson RBloomFilter，不存在一定返回 false，存在可能有极小误判，注意不支持直接删除）。",
      "缓存击穿：①互斥分布式锁（双重检查 Double-Check，仅放行一个线程回源重建）；②逻辑过期（Key 永不过期，Value 带 expireAt 时间戳，过期后异步线程池重建，旧数据兜底零阻塞）。",
      "缓存雪崩：①TTL 加随机抖动（如 30min + random(0~5min)）打散过期峰；②高可用哨兵/Cluster 架构；③本地 Caffeine 多级缓存 + Sentinel 熔断降级保护 DB。",
    ],
    pitfall:
      "热点 Key 不仅怕过期击穿，更怕单分片网卡被打爆（HotKey）：可通过本地 Caffeine 缓存 + Key 加随机后缀分散到多槽位缓解。",
    interviewQAs: [
      {
        q: "逻辑过期方案和互斥锁方案解决缓存击穿怎么选型？",
        a: "强一致性优先（如库存、资金）选互斥锁，允许短暂等待但不能读旧值；高可用低延迟优先（如商品详情、首页榜单）选逻辑过期，接口 RT 极稳且无锁等待。",
      },
    ],
    tags: ["缓存穿透", "布隆过滤器", "逻辑过期"],
  },
  {
    id: "redis-db-consistency",
    domain: "Redis",
    title: "Redis 与 MySQL 缓存双写一致性：Cache Aside 与 Canal 订阅",
    frequency: "高频必考",
    corePrinciple:
      "业界标准模式为 Cache Aside（旁路缓存）：读先查缓存未命中再查 DB 回填；写先更新 DB 再删除缓存（而非更新缓存，避免并发写乱序覆盖和冷数据无效计算）。",
    keyPoints: [
      "为什么是「先更 DB，再删缓存」？因为删缓存比更 DB 快得多，即使并发读写交错，发生「读旧写回覆盖新值」的概率极低（要求读操作晚于写操作完成且期间刚好缓存失效）。",
      "若删除缓存失败导致长期脏数据：①引入 MQ 异步重试删除；②更优雅的解耦方案是用 Canal / Debezium 监听 MySQL Binlog，异步精准删除或刷新 Redis 缓存。",
      "若业务要求强一致（如金融余额），不要盲目做复杂双写，直接读主库或加分布式读写锁串行化。",
    ],
    pitfall:
      "延迟双删（删缓存→更DB→sleep→再删缓存）的 sleep 时间难以精确评估且会拖慢接口吞吐，实际生产更推荐「Cache Aside + 合理 TTL 兜底 + Binlog 异步删缓存」。",
    interviewQAs: [
      {
        q: "先删缓存再更新 DB 为什么更容易出现数据不一致？",
        a: "线程 A 删除缓存后尚未提交 DB，线程 B 立即读缓存未命中并把 DB 旧值写回缓存，随后线程 A 提交新值，导致缓存长期残留旧数据直到过期。",
      },
    ],
    tags: ["CacheAside", "双写一致", "Canal"],
  },
  {
    id: "redis-persistence-eviction",
    domain: "Redis",
    title: "Redis 持久化（RDB / AOF 混合）与过期淘汰策略",
    frequency: "高频必考",
    corePrinciple:
      "RDB 通过 fork 子进程利用写时复制（COW）生成紧凑二进制快照，恢复极快但会丢失最近一次快照后的数据；AOF 追加记录每条写命令，通过 everysec 折中兼顾性能与最多 1 秒丢失；Redis 4.0+ 混合持久化在 AOF 重写时先写 RDB 全量头再追加增量 AOF。",
    keyPoints: [
      "过期删除采用「惰性删除（访问时发现过期才删）+ 定期抽样删除（每秒 10 次随机抽查 20 个带 TTL 的 Key）」组合，平衡 CPU 与内存。",
      "内存打满触发 maxmemory-policy 淘汰策略（共 8 种）：默认 noeviction 直接拒写；纯缓存强烈推荐 allkeys-lru 或 allkeys-lfu（按访问频率淘汰，更能识别突发偶发扫描）。",
      "bgsave / bgrewriteaof 执行 fork() 时，若主进程内存过大（如 >10GB）会导致页表拷贝耗时引发主线程瞬间抖动，建议单实例内存控制在 8GB 以内。",
    ],
    pitfall:
      "Redis 的 LRU 并非精确双向链表，而是随机采样 maxmemory-samples（默认 5）个 Key 淘汰最久未访问者，以极低内存成本逼近真 LRU。",
    interviewQAs: [
      {
        q: "Redis 为什么采用单线程模型还能支撑 10 万+ QPS？",
        a: "纯内存操作 + 高效数据结构 + epoll I/O 多路复用 + 避免多线程上下文切换与锁竞争；同时 Redis 6.0+ 引入了多线程处理网络 I/O 读写与协议解析，命令执行仍保持单线程原子性。",
      },
    ],
    tags: ["RDB", "AOF", "LRU淘汰"],
  },
  {
    id: "redis-distributed-lock",
    domain: "Redis",
    title: "Redis 分布式锁：SET NX PX、Lua 解锁与 Redisson 看门狗",
    frequency: "高频必考",
    corePrinciple:
      "手写基础分布式锁需满足：加锁原子性（SET key uuid NX PX 30000）、解锁原子性与防误删（Lua 脚本比对 uuid 一致才 DEL）、锁续期防业务未完锁已过期（Redisson Watchdog 自动续期）。",
    keyPoints: [
      "Redisson Watchdog 机制：仅当调用 lock() 未显式指定 leaseTime 时生效，默认锁 30 秒，后台定时任务每隔 10 秒（leaseTime/3）检查线程仍持有锁则自动续期回 30 秒。",
      "Redisson 可重入锁底层使用 Hash 结构：Key 为锁名，Field 为 UUID:threadId，Value 为重入次数，加锁 +1、解锁 -1 归零删 Key。",
      "主从切换锁丢失风险：Master 刚写入锁尚未异步复制到 Slave 就宕机，Slave 升主后另一客户端可重复加锁。强一致场景可选 ZooKeeper / Etcd，或 Redisson MultiLock（多独立节点半数以上加锁成功）。",
    ],
    pitfall:
      "若显式传参 lock(10, TimeUnit.SECONDS)，Redisson 不会启动 Watchdog 续期！此外千万不要把 unlock() 漏写在 finally 块，解锁前建议校验 isHeldByCurrentThread()。",
    interviewQAs: [
      {
        q: "为什么释放分布式锁必须使用 Lua 脚本？",
        a: "如果拆分为 GET 校验 value 与 DEL 两步，在 GET 刚通过时锁恰巧过期并被线程 B 重新获取，线程 A 执行 DEL 就会误删线程 B 的锁；Lua 脚本在 Redis 单线程中原子执行彻底杜绝竞态。",
      },
    ],
    tags: ["分布式锁", "Redisson", "Watchdog"],
  },

  // ==================== 3. Jenkins (4) ====================
  {
    id: "jenkins-pipeline",
    domain: "Jenkins",
    title: "Jenkins Declarative Pipeline（Jenkinsfile）与标准 Java CI/CD 流水线",
    frequency: "高频必考",
    corePrinciple:
      "将构建、单测、代码扫描、打包镜像与部署编排为版本化的 Jenkinsfile（Pipeline as Code），随 Git 仓库共同演进，替代脆弱的手工 Freestyle 界面配置。",
    keyPoints: [
      "标准 Java 流水线阶段：Checkout（拉取代码）→ Build & Test（mvn clean test -Dmaven.test.failure.ignore=false + JUnit/JaCoCo 报告）→ SonarQube 质量门禁 → Docker Build & Push → Deploy（K8s/SSH 滚动发布）→ Post 通知（企微/钉钉/邮件）。",
      "利用 Jenkins Shared Library 沉淀公共流水线模板，几十个微服务只需 5 行 Jenkinsfile 即可复用统一发布规范。",
      "post 块支持 always / success / failure / unstable 钩子，务必在 always 中执行 cleanWs() 防止构建节点磁盘爆满。",
    ],
    pitfall:
      "切忌将密码、Token 硬编码在 Jenkinsfile 中！必须托管在 Jenkins Credentials 中，并通过 withCredentials(...) 临时注入环境变量，日志会自动脱敏掩码。",
    interviewQAs: [
      {
        q: "Declarative Pipeline 和 Scripted Pipeline 有什么区别？",
        a: "Declarative 采用严格声明式 DSL（pipeline/agent/stages/post），校验友好、支持从指定 stage 重试（Restart from Stage），适合团队标准化；Scripted 基于完整 Groovy 脚本，灵活性高但可读性与维护成本更高。",
      },
    ],
    tags: ["Jenkinsfile", "Pipeline", "CI/CD"],
  },
  {
    id: "jenkins-master-agent",
    domain: "Jenkins",
    title: "Jenkins Controller-Agent 分布式构建与动态容器化节点",
    frequency: "核心进阶",
    corePrinciple:
      "生产环境严禁在 Controller（原 Master）节点执行编译打包，应将 Controller 专用于调度与界面展示，通过 SSH/JNLP 挂载多台 Agent 节点，或接入 Kubernetes Plugin 按需拉起临时 Pod 作为构建容器，任务结束即销毁。",
    keyPoints: [
      "使用 label 标签路由任务（如 agent { label 'jdk17-maven' }），实现不同 JDK/Node/Go 环境物理隔离。",
      "Maven 依赖缓存提速：在持久化 Agent 或 K8s PVC 上挂载共享 .m2/repository 并配置内网 Nexus 私服，单次构建时间可从 5 分钟降至 40 秒内。",
      "并发控制：在 options 中配置 disableConcurrentBuilds() 与 timeout(time: 15, unit: 'MINUTES')，防止同一环境并发覆盖部署或僵尸构建卡死 Executor。",
    ],
    pitfall:
      "多个并发构建共用同一个本地 .m2 目录时，Maven 3.x 默认文件锁不够安全，建议配合 Maven Takari 或给不同 Executor 分配独立本地仓库路径。",
    interviewQAs: [
      {
        q: "Git push 后如何自动触发 Jenkins 流水线而不是定时轮询？",
        a: "在 GitHub / GitLab 配置 Webhook 指向 Jenkins 的 Generic Webhook Trigger 或 GitLab Plugin 端点，携带校验 Secret Token 与分支过滤正则，实现秒级事件驱动构建。",
      },
    ],
    tags: ["分布式构建", "Webhook", "Maven加速"],
  },
  {
    id: "jenkins-docker-deploy",
    domain: "Jenkins",
    title: "Jenkins 集成 Docker 构建、镜像版本治理与零停机发布",
    frequency: "架构实战",
    corePrinciple:
      "每次构建使用「Git 短 Commit SHA + 构建号」作为不可变镜像 Tag（如 app:20261214-a1b2c3-42），推送私有 Harbor/ACR 仓库，坚决避免仅使用 latest 标签导致无法精准回滚。",
    keyPoints: [
      "构建容器内打包镜像的三种方案：挂载宿主机 docker.sock（简单但有 root 安全风险）、DinD（Docker-in-Docker）、无守护进程构建工具 Kaniko / BuildKit（K8s 环境最安全推荐）。",
      "生产发布策略：滚动更新（Rolling Update，配合 Spring Boot Actuator /actuator/health/readiness 探针与优雅停机 server.shutdown=graceful）、蓝绿发布（瞬时切流与秒级回滚）、金丝雀灰度发布。",
      "质量门禁：生产环境部署前加入 input 步骤人工审批确认，或先自动部署至 Staging 跑完集成冒烟测试再放行。",
    ],
    pitfall:
      "滚动发布若未配置优雅停机与就绪探针，旧容器直接 SIGKILL 会导致正在处理的请求返回 502，新容器尚未预热完成就接流量会引发超时抖动。",
    interviewQAs: [
      {
        q: "线上发版后发现严重 Bug，如何通过 Jenkins 实现 30 秒内回滚？",
        a: "因为每次发版都保留了带版本号的不可变 Docker 镜像，只需准备独立的 Rollback 参数化流水线（或使用 kubectl rollout undo），直接选择上一个健康镜像 Tag 重新部署，无需重新拉代码编译打包。",
      },
    ],
    tags: ["不可变镜像", "优雅停机", "回滚策略"],
  },
  {
    id: "jenkins-security-ops",
    domain: "Jenkins",
    title: "Jenkins 权限治理、构建提速与高可用维护实践",
    frequency: "核心进阶",
    corePrinciple:
      "随着研发团队扩大，需通过 RBAC（Role-Based Authorization Strategy）按项目/环境隔离发布权限，定期清理历史构建归档（buildDiscarder），并把配置代码化（JCasC）确保灾备可重建。",
    keyPoints: [
      "使用 logRotator(numToKeepStr: '20', artifactNumToKeepStr: '5') 限制保留构建记录与制品数量，防止 JENKINS_HOME 磁盘膨胀。",
      "Jenkins Configuration as Code（JCasC）将插件列表、全局工具、凭据结构声明在 YAML 中，故障时 5 分钟可拉起完全一致的新实例。",
      "多分支流水线（Multibranch Pipeline）自动为 PR/Feature 分支跑单测与 Lint 门禁，合并 main/release 分支才触发镜像推送与部署。",
    ],
    pitfall:
      "Jenkins 插件生态碎片化且存在 CVE 漏洞风险，升级插件前务必在测试实例验证兼容性并备份 JENKINS_HOME，严禁将 Jenkins 公网裸奔无鉴权暴露。",
    interviewQAs: [
      {
        q: "如何区分 CI（持续集成）与 CD（持续交付/部署）在流水线中的职责边界？",
        a: "CI 聚焦代码合并前的自动化验证（编译、单测、静态扫描、打制品包）确保主干随时可发布；CD 聚焦制品向测试/预发/生产环境的自动化推进、配置注入、灰度验证与一键回滚。",
      },
    ],
    tags: ["RBAC", "JCasC", "多分支流水线"],
  },

  // ==================== 4. MySQL (5) ====================
  {
    id: "mysql-mvcc",
    domain: "MySQL",
    title: "InnoDB MVCC 多版本并发控制与 ReadView 原理",
    frequency: "高频必考",
    corePrinciple:
      "MVCC 让普通 SELECT（快照读）无需加锁即可并发读取历史版本，通过每行隐藏列（trx_id 最近修改事务 ID、roll_pointer 回滚指针）、Undo Log 版本链与 ReadView 一致性视图协同实现。",
    keyPoints: [
      "ReadView 四大核心字段：m_ids（当前活跃未提交事务列表）、min_trx_id（活跃最小 ID）、max_trx_id（下一个待分配 ID）、creator_trx_id（当前事务自身 ID）。",
      "可见性判定：trx_id == creator 或 < min_trx_id 可见；>= max_trx_id 不可见；介于之间若不在 m_ids 中可见，否则顺着 roll_pointer 沿 Undo Log 链向上找旧版本。",
      "RC（读已提交）与 RR（可重复读）的本质区别：RC 每次 SELECT 都重新生成新 ReadView；RR 仅在事务内第一次快照读时生成一次 ReadView 并复用至事务结束。",
    ],
    pitfall:
      "RR 隔离级别下快照读通过 MVCC 避免幻读，但若同一事务中先快照读、随后对新插入行执行了当前读 UPDATE（改变了该行 trx_id 为当前事务），再次快照读就能看到该行——这就是经典「快照读混用当前读」引发的幻读现象。",
    interviewQAs: [
      {
        q: "什么是当前读（Current Read）和快照读（Snapshot Read）？",
        a: "普通不加锁 SELECT 是快照读，读 MVCC 历史版本；SELECT ... FOR UPDATE / LOCK IN SHARE MODE 以及 INSERT / UPDATE / DELETE 都是当前读，必须读最新已提交数据并加行锁/临键锁。",
      },
    ],
    tags: ["MVCC", "ReadView", "UndoLog"],
  },
  {
    id: "mysql-logs-2pc",
    domain: "MySQL",
    title: "MySQL 三大日志（Redo / Undo / Binlog）与两阶段提交",
    frequency: "高频必考",
    corePrinciple:
      "InnoDB 采用 WAL（Write-Ahead Logging）思想：更新先改内存 Buffer Pool 并顺序写 Redo Log 保证崩溃恢复（持久性 D），写 Undo Log 支持回滚与 MVCC（原子性 A），Server 层写 Binlog 用于主从复制与归档；通过内部 XA 两阶段提交保证 Redo Log 与 Binlog 逻辑一致。",
    keyPoints: [
      "两阶段提交流程：①InnoDB 写 Redo Log 置为 prepare 状态 → ②Server 层写 Binlog 并刷盘 → ③InnoDB 将 Redo Log 置为 commit 状态。",
      "崩溃恢复判定：若 Redo Log 处于 prepare 状态，则根据 XID 校验 Binlog 是否完整——完整则提交事务，不完整则回滚，绝不会出现主库有数据而从库丢失（或反之）。",
      "双 1 配置（金融级安全）：innodb_flush_log_at_trx_commit = 1（每次提交 Redo 刷盘）且 sync_binlog = 1（每次提交 Binlog 刷盘）。",
    ],
    pitfall:
      "Redo Log 是固定大小循环写的物理日志（记录数据页物理偏移修改），不能替代归档；Binlog 是追加写的逻辑日志，线上务必使用 ROW 格式避免主从函数/非确定语句导致数据漂移。",
    interviewQAs: [
      {
        q: "为什么有了 Redo Log 还需要 Binlog？只留一个不行吗？",
        a: "Binlog 是 MySQL Server 层日志，支持所有存储引擎且可全量归档与主从同步，但不具备 crash-safe 崩溃恢复脏页能力；Redo Log 是 InnoDB 引擎专有物理日志，循环覆盖写，专精崩溃恢复，两者职责互补。",
      },
    ],
    tags: ["RedoLog", "Binlog", "两阶段提交"],
  },
  {
    id: "mysql-locks-deadlock",
    domain: "MySQL",
    title: "InnoDB 行锁、间隙锁（Gap Lock）、临键锁与死锁排查",
    frequency: "高频必考",
    corePrinciple:
      "InnoDB 行锁实际上是加在「索引记录」上的！RR 隔离级别下默认使用 Next-Key Lock（临键锁 = 记录锁 + 左侧间隙锁，左开右闭区间），用于在当前读场景下防止其他事务插入幻影行。",
    keyPoints: [
      "如果 UPDATE / DELETE 的 WHERE 条件没有命中有效索引，InnoDB 会走全表扫描并锁住所有记录及间隙，实质退化为表锁！",
      "唯一索引等值查询命中记录时，临键锁退化为记录锁（Record Lock）；未命中记录时退化为间隙锁（Gap Lock）。",
      "高并发场景死锁典型诱因：两事务以相反顺序加锁，或并发执行「先查无记录（加间隙锁）→ 再 INSERT（申请插入意向锁互斥）」。",
    ],
    pitfall:
      "间隙锁之间是兼容的（两事务可同时锁住同一间隙），但间隙锁会阻塞插入意向锁！若业务不需要 RR 的防幻读语义，很多互联网大厂（如阿里/字节）会将隔离级别设为 RC 消除间隙锁大幅减少死锁。",
    interviewQAs: [
      {
        q: "线上出现 MySQL 死锁该如何快速定位根因？",
        a: "执行 SHOW ENGINE INNODB STATUS 查看 LATEST DETECTED DEADLOCK 区块，重点看两个事务分别正在执行的 SQL、各自已持有（HOLDS THE LOCK）与正在等待（WAITING FOR THIS LOCK）的索引锁类型（Record/Gap/Insert Intention）。",
      },
    ],
    tags: ["临键锁", "间隙锁", "死锁排查"],
  },
  {
    id: "mysql-buffer-pool",
    domain: "MySQL",
    title: "InnoDB Buffer Pool、Change Buffer 与改进型 LRU 算法",
    frequency: "核心进阶",
    corePrinciple:
      "InnoDB 以 16KB 页为单位把磁盘数据缓存进内存 Buffer Pool；为了防止全表扫描瞬间把热点页全部冲刷出缓存，MySQL 对传统 LRU 做了冷热分离（Young 5/8 + Old 3/8）并引入停留时间窗口。",
    keyPoints: [
      "新读入的页先插入 Old 区头部，仅当该页在 Old 区停留超过 innodb_old_blocks_time（默认 1000ms）后再次被访问，才会晋升到 Young 区头部，彻底隔离全表扫描污染。",
      "Change Buffer（写缓冲）：针对「非唯一普通二级索引」的增删改，若目标页不在 Buffer Pool 中，先缓存在 Change Buffer 避免随机磁盘 I/O，等后续读取该页时再 Merge 合并。",
      "Buffer Pool 大小（innodb_buffer_pool_size）在独立数据库服务器上通常配置为物理内存的 60%~75%。",
    ],
    pitfall:
      "唯一索引无法使用 Change Buffer（因为插入前必须先将页读入内存做唯一性冲突校验），因此在高写入表上，如果业务层已保证唯一性，用普通二级索引写入性能显著优于唯一索引。",
    interviewQAs: [
      {
        q: "什么是 Doublewrite Buffer（双写缓冲），为什么需要它？",
        a: "MySQL 数据页 16KB 而操作系统写磁盘页为 4KB，刷脏页中途宕机可能出现「页写一半（Partial Page Write）」损坏，此时 Redo Log 也无法恢复。写脏页前先顺序写入 Doublewrite 副本，崩溃时即可用完整副本修复后再重放 Redo Log。",
      },
    ],
    tags: ["BufferPool", "ChangeBuffer", "双写缓冲"],
  },
  {
    id: "mysql-explain-slowsql",
    domain: "MySQL",
    title: "慢查询治理与 EXPLAIN 执行计划核心字段解读",
    frequency: "高频必考",
    corePrinciple:
      "排查慢 SQL 的黄金步骤：开启 slow_query_log 捕获 → 用 EXPLAIN / EXPLAIN ANALYZE 查看访问类型、实际选用的索引与扫描行数 → 结合索引改造、SQL 改写或架构拆分优化。",
    keyPoints: [
      "type 性能由优到劣：system > const（主键/唯一等值）> eq_ref > ref（非唯一索引等值）> range（范围）> index（全索引扫描）> ALL（全表扫描，线上大表红线至少达到 range/ref）。",
      "Extra 关键信号：Using index（触发覆盖索引，极佳）；Using index condition（触发索引下推 ICP）；Using filesort（需内存/磁盘外部排序，考虑利用索引有序性消除）；Using temporary（建临时表，警惕 GROUP BY/DISTINCT 未走索引）。",
      "key_len 可精准推算出联合索引实际命中了前几列（注意允许 NULL 会多占 1 字节，utf8mb4 每个字符占 4 字节，VARCHAR 多 2 字节变长长度）。",
    ],
    pitfall:
      "EXPLAIN 中的 rows 只是基于采样统计信息的估算值，并非真实返回行数；MySQL 8.0.18+ 可用 EXPLAIN ANALYZE 拿到真实执行耗时与每步实际扫描行数。",
    interviewQAs: [
      {
        q: "为什么表里明明建了索引，MySQL 优化器却选择了全表扫描？",
        a: "优化器基于成本模型（Cost-Based）做决策：若普通二级索引筛选出的行数超过全表约 20%~30%，大量随机回表 I/O 成本会高于顺序全表扫描；此外统计信息过期也可导致误判，可执行 ANALYZE TABLE 刷新。",
      },
    ],
    tags: ["EXPLAIN", "慢查询", "成本优化器"],
  },

  // ==================== 5. 数据库索引 (5) ====================
  {
    id: "index-bplustree",
    domain: "数据库索引",
    title: "为什么 MySQL 索引选用 B+ 树而不是 B 树、红黑树或 Hash？",
    frequency: "高频必考",
    corePrinciple:
      "数据库索引存放在磁盘上，核心优化目标是最小化磁盘随机 I/O 次数。B+ 树矮胖多路平衡、非叶子节点只存键值不存行数据，单页（16KB）可容纳上千指针，3 层高度即可支撑 2000 万+ 数据，且叶子节点用双向链表串连极度适合范围查询。",
    keyPoints: [
      "vs 二叉/红黑树：二叉树单节点仅 2 个分支，千万数据树高超 23 层，每次查需 20+ 次磁盘 I/O；B+ 树仅需 2~3 次 I/O（且根节点常驻 Buffer Pool）。",
      "vs B 树：B 树非叶子节点也存整行数据，导致单页能放的键数锐减、树变高，且范围查询需不断中序回溯父节点；B+ 树查询路径长度稳定，范围扫描沿叶链表顺序读取。",
      "vs Hash 索引：Hash 仅支持 O(1) 等值查询，不支持范围查询（>、<、BETWEEN）、ORDER BY 排序及最左前缀模糊匹配。",
    ],
    pitfall:
      "InnoDB 主键强烈推荐自增递增（如自增 BIGINT 或趋势递增雪花 ID）：若使用无序 UUID 作主键，每次插入会触发频繁页分裂（Page Split）和大量随机写，空间碎片严重且所有二级索引体积同步膨胀。",
    interviewQAs: [
      {
        q: "一棵 3 层高度的 InnoDB B+ 树大概能存多少行数据？",
        a: "假设每行 1KB，叶子页 16KB 存约 16 行；非叶子页每条索引项（8B 主键 + 6B 指针 = 14B）可存约 1170 个分支。3 层总容量约 1170 × 1170 × 16 ≈ 2190 万行。",
      },
    ],
    tags: ["B+树", "页分裂", "主键设计"],
  },
  {
    id: "index-clustered-covering",
    domain: "数据库索引",
    title: "聚簇索引、回表查询、覆盖索引与索引下推（ICP）",
    frequency: "高频必考",
    corePrinciple:
      "InnoDB 表数据本身就是按主键组织的聚簇索引（叶子节点存整行记录）；二级索引叶子节点仅存「索引列 + 主键 ID」，查询非索引列时需拿主键回查聚簇索引即「回表」。覆盖索引与 ICP 都是减少回表次数的利器。",
    keyPoints: [
      "覆盖索引（Covering Index）：查询所需的所有列（SELECT + WHERE + ORDER BY）全部包含在二级索引树中，无需回表，EXPLAIN 显示 Using index，性能可提升数倍。",
      "索引下推（ICP，MySQL 5.6+）：对联合索引 (a, b) 执行 WHERE a = 1 AND b LIKE '%x' 时，存储引擎层先直接用索引里的 b 过滤不满足条件的记录，再对剩余记录回表，大幅减少无效回表。",
      "严禁滥用 SELECT *：不仅增加网络与内存传输，更会直接破坏覆盖索引优化机会。",
    ],
    pitfall:
      "若表未显式定义主键，InnoDB 会选第一个非空唯一索引作聚簇索引，再没有则会隐式生成 6 字节全局自增 row_id（高并发下存在全局字典锁竞争）。",
    interviewQAs: [
      {
        q: "为什么二级索引叶子节点存主键 ID 而不直接存行的物理磁盘地址？",
        a: "虽然查二级索引多了一次主键树检索（回表），但当发生页分裂或行移动导致物理地址变化时，无需同步修改表上所有二级索引，大幅降低维护成本。",
      },
    ],
    tags: ["聚簇索引", "覆盖索引", "索引下推"],
  },
  {
    id: "index-leftmost-prefix",
    domain: "数据库索引",
    title: "联合索引最左前缀原则与列顺序黄金法则",
    frequency: "高频必考",
    corePrinciple:
      "联合索引 (a, b, c) 在 B+ 树中先按 a 排序，a 相同时按 b 排序，b 相同时按 c 排序。查询必须从最左列 a 开始匹配才能利用索引有序性，遇到范围查询（>、<）后其右侧列的索引有序性会中断。",
    keyPoints: [
      "注意：>=、<=、BETWEEN、LIKE 'abc%' 在 MySQL 中并不会中断右侧列匹配（仅纯 > / < 会中断），且 WHERE 中写的顺序（如 b=2 AND a=1）会被优化器自动重排，不影响命中。",
      "联合索引列排序黄金口诀：①等值匹配列放前面，范围查询列放后面；②区分度（选择性 COUNT(DISTINCT col)/COUNT(*)）高的列放前面；③高频独立查询列放最左，复用一个联合索引替代多个单列索引。",
      "利用联合索引消除 filesort：例如 WHERE status = 1 ORDER BY create_time DESC，建 (status, create_time) 即可直接按索引顺序读出无需额外排序。",
    ],
    pitfall:
      "在单表建十几个单列索引不仅拖慢 INSERT/UPDATE 性能，还浪费 Buffer Pool 内存，应优先通过 2~3 个精心设计的联合索引覆盖核心查询场景。",
    interviewQAs: [
      {
        q: "联合索引 (a, b, c)，执行 WHERE a = 1 AND b > 10 AND c = 5 时，c 能用到索引吗？",
        a: "c 无法用于 B+ 树二分定位（因为 b > 10 范围内 c 是无序的），但可以触发索引下推（ICP），在存储引擎遍历完满足 a=1 且 b>10 的索引项时，直接用 c=5 过滤后再回表。",
      },
    ],
    tags: ["联合索引", "最左前缀", "区分度"],
  },
  {
    id: "index-invalidation",
    domain: "数据库索引",
    title: "MySQL 索引失效 8 大经典场景与规避方案",
    frequency: "高频必考",
    corePrinciple:
      "索引本质上是按「原列值」有序排列的 B+ 树，任何破坏原始值有序性或触发隐式转换的写法，都会让优化器无法定位区间而退化为全表扫描。",
    keyPoints: [
      "① 对索引列做函数或运算：WHERE YEAR(create_time) = 2026 或 id + 1 = 10 → 改写为范围查询 create_time >= '2026-01-01' AND create_time < '2027-01-01'。",
      "② 隐式类型转换：VARCHAR 列 phone 传整数 WHERE phone = 13800138000，MySQL 会把字符串转数字（等价于 CAST(phone AS SIGNED)），索引直接失效！反之 INT 列传字符串不会失效。",
      "③ 左模糊匹配 LIKE '%keyword'（需全文搜索应接入 Elasticsearch 或倒排索引）；④ 隐式字符集转换（两表 JOIN 字段 utf8 与 utf8mb4 不一致）。",
      "⑤ OR 连接未全部加索引的列；⑥ 违背最左前缀；⑦ IS NOT NULL / != / NOT IN 在过滤比低时往往走全表扫描。",
    ],
    pitfall:
      "联表 JOIN 时两张表的关联字段如果一个是 utf8mb3、一个是 utf8mb4（或排序规则 collation 不同），被驱动表索引会静默失效造成线上雪崩，务必在建表规范中全局统一 utf8mb4_0900_ai_ci。",
    interviewQAs: [
      {
        q: "为什么 VARCHAR 索引列传入数字会失效，而 INT 索引列传入数字字符串却不会失效？",
        a: "MySQL 规则是将字符串转换为浮点数进行比较：VARCHAR 列传数字相当于对索引列套了函数导致失效；INT 列传字符串则是把常量参数转成数字，索引列本身未动，仍可走索引。",
      },
    ],
    tags: ["索引失效", "隐式转换", "SQL调优"],
  },
  {
    id: "index-deep-pagination",
    domain: "数据库索引",
    title: "千万级表深分页优化：延迟关联与游标分页",
    frequency: "架构实战",
    corePrinciple:
      "执行 SELECT * FROM orders ORDER BY id LIMIT 1000000, 20 时，MySQL 需要先扫描并回表 1000020 条完整行记录，再丢弃前 100 万条，导致 I/O 爆炸与 RT 飙升。",
    keyPoints: [
      "方案一（游标分页 / Seek Method，最优）：前端传上一页最后一条的 id，改写为 WHERE id > last_id ORDER BY id LIMIT 20，始终 O(log n) 精准定位，适合无限滚动流。",
      "方案二（延迟关联 / 子查询覆盖索引）：先在二级索引树上用覆盖索引仅查出 20 个主键 ID（SELECT id FROM orders WHERE ... LIMIT 1000000, 20），再与原表 INNER JOIN 只回表 20 次。",
      "方案三（业务限制）：绝大多数用户不会翻超过第 100 页，参考搜索引擎直接限制最大翻页深度并引导使用条件筛选。",
    ],
    pitfall:
      "延迟关联如果排序字段不是索引列，子查询仍会触发 filesort，因此必须确保子查询里的 WHERE + ORDER BY 能完全走同一套覆盖索引。",
    interviewQAs: [
      {
        q: "如果按非唯一字段（如 create_time）做游标分页，相同时间戳的数据怎么防止漏查或重复？",
        a: "使用复合游标 (create_time, id)：查询条件写为 (create_time > ? OR (create_time = ? AND id > ?)) ORDER BY create_time, id LIMIT 20，确保全局严格全序无遗漏。",
      },
    ],
    tags: ["深分页", "延迟关联", "游标分页"],
  },

  // ==================== 6. MQ (5) ====================
  {
    id: "mq-reliability",
    domain: "MQ",
    title: "消息队列零丢失三端保障（生产 / Broker / 消费）",
    frequency: "高频必考",
    corePrinciple:
      "确保核心业务消息（如订单支付、资金清算）绝不丢失，必须在「生产者发送 → Broker 持久化复制 → 消费者处理确认」三个环节形成完整闭环，缺一不可。",
    keyPoints: [
      "生产端：采用同步发送 + 确认回调（Kafka acks=all + retries；RabbitMQ Publisher Confirm；RocketMQ 同步 SendResult）；极端高可靠场景配合「本地消息表」与业务同事务落库，定时任务扫描补偿。",
      "Broker 端：开启持久化（RabbitMQ 队列与消息双持久化；RocketMQ 同步刷盘 SYNC_FLUSH + 同步双写 SYNC_MASTER；Kafka replication.factor >= 3 且 min.insync.replicas >= 2，关闭 unclean.leader.election）。",
      "消费端：关闭自动提交（enable.auto.commit=false / 手动 ACK），务必在业务逻辑完整落库成功之后再手动提交 Offset / ACK。",
    ],
    pitfall:
      "消费端如果在主线程收到消息后直接丢进异步线程池并立刻返回 ACK，一旦进程重启或线程池满，内存里尚未执行的消息就会永久丢失！",
    interviewQAs: [
      {
        q: "开启了三端可靠保障后，为什么反而必然会出现消息重复消费？",
        a: "分布式网络存在超时假死：Broker 落盘成功但 ACK 回包超时，生产者自动重试就会发出两条相同消息；消费端处理完业务未及提交 Offset 宕机重启也会重新拉取。因此 At-Least-Once 必须配消费幂等才能等价于 Exactly-Once。",
      },
    ],
    tags: ["消息不丢失", "acks=all", "本地消息表"],
  },
  {
    id: "mq-idempotency",
    domain: "MQ",
    title: "MQ 消费幂等性设计：唯一键、状态机与 Token 防重",
    frequency: "高频必考",
    corePrinciple:
      "幂等性指同一条业务消息无论消费 1 次还是 N 次，对系统最终状态的影响完全一致。应围绕全局唯一业务键（如 orderNo / payTxId，而非易变的 MQ msgId）在数据层兜底。",
    keyPoints: [
      "方案一（数据库唯一索引 / 防重表，最稳妥）：建去重表以 biz_id 建 UNIQUE KEY，与业务更新放在同一个本地事务内，重复消息直接触发 DuplicateKeyException 捕获忽略并 ACK。",
      "方案二（业务状态机 + 乐观锁）：UPDATE orders SET status = 'PAID', version = version + 1 WHERE order_no = ? AND status = 'UNPAID'，利用受影响行数 == 1 原子判重。",
      "方案三（Redis SET NX 预拦截 + DB 兜底）：先用 Redis 拦截 99% 高并发重放请求，核心账务仍以 DB 唯一约束作为最后防线。",
    ],
    pitfall:
      "单纯用 Redis SET NX 做幂等存在风险：若消费逻辑中途异常回滚但忘记删除 Redis 标记，后续重试会被误判为已消费导致漏单；或者 Redis 宕机丢失标记导致击穿，故关键链路一定要 DB 兜底。",
    interviewQAs: [
      {
        q: "为什么不推荐直接拿 MQ 自身生成的 messageId 作为幂等键？",
        a: "如果是上游业务接口超时重试重新投递，MQ 会为同一笔业务分配全新的 messageId，用 messageId 去重会失效；必须由生产者透传业务语义唯一 ID（如订单号 + 操作类型）。",
      },
    ],
    tags: ["幂等性", "唯一索引", "乐观锁"],
  },
  {
    id: "mq-ordering-backlog",
    domain: "MQ",
    title: "顺序消息实现与百万级消息积压应急方案",
    frequency: "高频必考",
    corePrinciple:
      "全局顺序会彻底扼杀吞吐，实际生产几乎全部采用「局部顺序」：把需要保序的一组消息（如同一 orderId 的创建→支付→发货）按 Key Hash 路由到同一个 Partition / Queue，且每个队列仅由单个线程顺序消费。",
    keyPoints: [
      "顺序消费切忌多线程并发消费同一分区；若想提速，可在消费端按业务 Key 取模路由到内存 N 个阻塞队列，由 N 个工作线程各自串行处理。",
      "百万级消息积压应急三步走：①先紧急排查并修复消费端 Bug（如慢 SQL、死锁、下游超时）；②若消费能力不足且分区数已固定无法直接靠加机器提速，可临时新建一个 10 倍分区数的新 Topic，用轻量转发消费组把积压消息快速分流到新 Topic 并扩容 10 倍消费者加速消化；③事后迁回原链路。",
      "设置消费失败重试上限并配置死信队列（DLQ），防止单条「毒丸消息」无限重试卡死整个顺序分区。",
    ],
    pitfall:
      "Kafka 生产端若开启重试且 max.in.flight.requests.per.connection > 1 未开幂等性，前一批失败重发可能排在后一批之后导致乱序；开启 enable.idempotence=true 即可在 <=5 并发请求下保证分区严格有序。",
    interviewQAs: [
      {
        q: "Kafka 消费者组数量超过 Topic 的 Partition 数量会怎样？",
        a: "Kafka 规定同一消费者组内一个 Partition 同一时刻最多只能被一个 Consumer 实例消费，多出来的 Consumer 会处于闲置（Idle）状态无法分担负载，因此扩容消费者必须同步保证分区数足够。",
      },
    ],
    tags: ["顺序消息", "消息积压", "死信队列"],
  },
  {
    id: "mq-selection-architecture",
    domain: "MQ",
    title: "主流 MQ 架构选型对比：Kafka vs RocketMQ vs RabbitMQ",
    frequency: "核心进阶",
    corePrinciple:
      "没有银弹，选型看吞吐量、延迟、功能特性与团队技术栈：大数据日志流选 Kafka，Java 电商/金融业务全能选 RocketMQ，轻量低延迟复杂路由选 RabbitMQ。",
    keyPoints: [
      "Kafka：单机百万级 TPS，依赖顺序磁盘写 + PageCache + sendfile 零拷贝 + 批量压缩；KRaft 模式已移除 ZooKeeper；原生缺少灵活延迟队列与事务消息。",
      "RocketMQ：阿里开源纯 Java 生态，十万级 TPS，原生支持事务消息（半消息 + 回查）、任意精度延迟消息（5.x 时间轮）、死信队列、消息轨迹与 Tag 服务端过滤。",
      "RabbitMQ：Erlang 编写，微秒级极低延迟，Exchange（Direct/Topic/Fanout/Headers）路由极其灵活，但单机万级吞吐，大量消息堆积时内存与性能下降明显。",
    ],
    pitfall:
      "RocketMQ 所有 Topic 共用同一个 CommitLog 顺序写盘，保证万级 Topic 下写性能不退化；而 Kafka 每个 Partition 独立日志文件，单 Broker 分区过多会导致磁盘顺序写退化为随机写。",
    interviewQAs: [
      {
        q: "RocketMQ 事务消息的「半消息（Half Message）」机制是如何工作的？",
        a: "①生产者发 Half Message 到 Broker（对消费者不可见）；②Broker 确认后生产者执行本地 DB 事务；③根据本地事务结果发送 Commit 或 Rollback；④若生产者宕机未发送二次确认，Broker 定时反查生产者的事务状态回查接口最终决定提交或回滚。",
      },
    ],
    tags: ["Kafka", "RocketMQ", "RabbitMQ"],
  },
  {
    id: "mq-delay-dlq",
    domain: "MQ",
    title: "延迟消息与订单超时自动关闭的工程实现",
    frequency: "架构实战",
    corePrinciple:
      "电商 30 分钟未支付自动关单、审批超时提醒等场景依赖延迟消息实现异步解耦，替代高频轮询扫表对数据库造成的巨大压力。",
    keyPoints: [
      "RocketMQ 5.x 原生支持基于时间轮的任意毫秒级延迟投递（不再局限于 4.x 的 18 个固定延迟级别）。",
      "RabbitMQ 可通过「TTL + 死信交换机 DLX」或官方 delayed-message 插件实现；注意纯队列 TTL 若每条消息 TTL 不同会产生队头阻塞（前一条未过期挡住后面已过期的消息）。",
      "关单消费逻辑必须加幂等与状态校对：先向第三方支付渠道反查真实支付状态，确认未支付才执行 CAS 关单并释放库存。",
    ],
    pitfall:
      "千万不要只依赖延迟消息关单而不做兜底，极端情况下建议辅以低频定时对账任务扫描超期未决订单，形成双保险。",
    interviewQAs: [
      {
        q: "RabbitMQ 使用单条消息设置 TTL + DLX 为什么会出现延迟不准？",
        a: "RabbitMQ 仅在消息到达队列头部准备被消费时才检查是否过期，如果队头是一条 1 小时 TTL 的消息，后面 5 分钟 TTL 的消息即使到期也要等队头出队后才会转入死信队列。",
      },
    ],
    tags: ["延迟消息", "时间轮", "超时关单"],
  },

  // ==================== 7. Docker (4) ====================
  {
    id: "docker-namespace-cgroups",
    domain: "Docker",
    title: "Docker 底层三大基石：Namespace、Cgroups 与 OverlayFS",
    frequency: "高频必考",
    corePrinciple:
      "容器并非轻量虚拟机，而是共享宿主机 Linux 内核的受限进程：通过 Namespace 实现视图隔离（看不见别人），通过 Cgroups 实现资源配额（用不超限额），通过 OverlayFS 联合文件系统实现镜像分层复用。",
    keyPoints: [
      "6 大核心 Namespace：PID（进程号隔离）、NET（独立网卡/IP/端口）、MNT（挂载点/文件系统）、UTS（主机名）、IPC（进程间通信）、USER（用户映射）。",
      "Cgroups（Control Groups v1/v2）：精确限制容器的 CPU 核数配额、内存上限（超限触发 OOM Killer 杀进程，exit code 137）与磁盘/网络 I/O。",
      "OverlayFS 镜像分层：底层 lowerdir 为只读镜像层（多容器共享节省磁盘与页缓存），顶层 upperdir 为容器专属可写层，修改底层文件时触发写时复制（Copy-on-Write）。",
    ],
    pitfall:
      "容器内退出码 137（128 + 9 SIGKILL）绝大多数是触碰 Cgroups 内存上限被宿主机 OOM Killer 强杀，排查时先看 docker inspect 的 OOMKilled 字段与宿主机 dmesg 日志。",
    interviewQAs: [
      {
        q: "Docker 容器和传统虚拟机（VM）的核心区别是什么？",
        a: "虚拟机通过 Hypervisor 虚拟整套硬件并运行独立 Guest OS，启动分钟级、内存占用 GB 级；容器直接复用宿主机内核进程，启动毫秒级、几乎无额外虚拟化损耗，但内核级强安全隔离弱于 VM。",
      },
    ],
    tags: ["Namespace", "Cgroups", "OverlayFS"],
  },
  {
    id: "docker-multistage-jvm",
    domain: "Docker",
    title: "Java 应用 Dockerfile 多阶段构建与容器内 JVM 内存调优",
    frequency: "高频必考",
    corePrinciple:
      "通过 Multi-Stage Build 将 Maven 编译环境与最终运行环境分离，仅把编译产物 JAR / Spring Boot 分层文件拷贝至精简 JRE 基础镜像，并将镜像体积从 700MB 压缩至 ~180MB，同时正确配置容器感知的 JVM 内存参数。",
    keyPoints: [
      "层缓存最大化：先 COPY pom.xml 并运行 mvn dependency:go-offline，再 COPY src 编译，业务改代码时完全命中依赖层缓存。",
      "Spring Boot 2.3+ 支持 Layered JAR（layers.idx）：把 dependencies / spring-boot-loader / snapshot-dependencies / application 分四层拷贝，发版时仅推送几百 KB 的业务代码层。",
      "容器内 JVM 参数：JDK 11/17/21 默认开启 UseContainerSupport，推荐用 -XX:MaxRAMPercentage=75.0 -XX:InitialRAMPercentage=75.0 替代写死 -Xmx，预留 25% 给 Metaspace、线程栈与 DirectMemory 防止 OOMKill。",
    ],
    pitfall:
      "Dockerfile 中尽量使用非 root 用户运行（USER appuser），使用 exec 数组形式 ENTRYPOINT [\"java\", ...] 确保 Java 进程作为 PID 1 直接接收 SIGTERM 触发 Spring Boot 优雅停机（shell 形式会被 /bin/sh 吞掉信号）。",
    interviewQAs: [
      {
        q: "为什么给容器配了 2GB 内存、JVM 设置 -Xmx2g 还是会被 OOM Killed？",
        a: "-Xmx 只限制堆内存（Heap），JVM 进程总内存还包括元空间（Metaspace）、JIT CodeCache、每个线程 1MB 栈空间、堆外 DirectByteBuffer 及 glibc 原生内存，总和超 2GB 就会被内核 OOM Killer 终止。",
      },
    ],
    tags: ["多阶段构建", "JVM调优", "优雅停机"],
  },
  {
    id: "docker-network-volume",
    domain: "Docker",
    title: "Docker 网络模式（Bridge / Host / Overlay）与数据卷持久化",
    frequency: "核心进阶",
    corePrinciple:
      "容器销毁后可写层数据随之丢失，数据库/日志等有状态数据必须通过 Volume 卷挂载持久化；容器间通信依赖虚拟网桥 veth pair 与 iptables/NAT 或跨主机 Overlay VXLAN 隧道。",
    keyPoints: [
      "Bridge 模式（默认）：通过 docker0 网桥分配独立内网 IP；自定义 bridge 网络内置 Docker DNS，容器间可直接用服务名互相解析（默认 bridge 不支持）。",
      "Host 模式：共享宿主机网络命名空间，零 NAT 转发开销、性能最高，但容易端口冲突且网络隔离性下降。",
      "Volume vs Bind Mount：Named Volume 由 Docker 托管在 /var/lib/docker/volumes 下，适合数据库持久化且跨平台一致；Bind Mount 直接挂载宿主机目录，适合本地开发热重载与配置文件注入。",
    ],
    pitfall:
      "生产容器不要把日志直接狂写进默认 json-file 日志驱动且不设上限，否则单个容器日志就能把宿主机根分区打满，应在 daemon.json 中配置 max-size 与 max-file 轮转。",
    interviewQAs: [
      {
        q: "Docker Compose 中 depends_on 能保证 Java 服务在 MySQL 完全初始化就绪后才启动吗？",
        a: "普通 depends_on 仅保证容器进程已启动（Started），不保证 MySQL 已监听端口并初始化完毕；必须给 MySQL 配置 healthcheck 并在 Java 服务上设置 condition: service_healthy。",
      },
    ],
    tags: ["Docker网络", "Volume", "Healthcheck"],
  },
  {
    id: "docker-troubleshooting",
    domain: "Docker",
    title: "生产容器排障命令手册与无 JDK 工具链诊断（Arthas / jcmd）",
    frequency: "架构实战",
    corePrinciple:
      "精简 JRE/Distroless 镜像内通常没有完整调试工具，掌握容器资源监控、堆转储持久化与旁路调试（Ephemeral Debug Container / Arthas）是 Java 线上应急必备技能。",
    keyPoints: [
      "高频排障链：docker ps -a（看 Exit Code）→ docker logs --tail 200 -f → docker stats（实时 CPU/内存）→ docker inspect（看 OOMKilled 与 Env）。",
      "OOM 现场保留：JVM 参数加上 -XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=/dumps/，并将 /dumps 挂载到宿主机卷，避免容器崩溃重启后 dump 文件随可写层丢失。",
      "线上 CPU 100% 定位：宿主机或容器内 top -Hp <pid> 找飙高线程 TID → printf '%x\\n' <tid> 转十六进制 → jstack <pid> | grep -A 30 <hex> 精准锁定死循环或频繁 GC 堆栈。",
    ],
    pitfall:
      "容器内直接把 HeapDump 写进临时目录且未挂卷，会导致容器刚一 OOM 重启现场就荡然无存，白白错过根因线索。",
    interviewQAs: [
      {
        q: "容器退出码 137 和 143 分别代表什么含义？",
        a: "137 = 128 + 9（SIGKILL 强杀，常见于超内存 OOMKilled 或优雅停机超时被强杀）；143 = 128 + 15（SIGTERM 正常优雅终止信号，通常属于正常缩容或滚动重启）。",
      },
    ],
    tags: ["容器排障", "HeapDump", "ExitCode"],
  },

  // ==================== 8. Java 基础 (6) ====================
  {
    id: "java-hashmap-chm",
    domain: "Java 基础",
    title: "HashMap 与 ConcurrentHashMap（JDK 1.7 vs 1.8）核心源码演进",
    frequency: "高频必考",
    corePrinciple:
      "JDK 1.8 HashMap 采用「数组 + 链表 + 红黑树」，扰动函数 (h = key.hashCode()) ^ (h >>> 16) 混合高低位降低碰撞；ConcurrentHashMap 1.8 摒弃 Segment 分段锁，改为「CAS + synchronized 锁定单个桶头节点」并发粒度更细。",
    keyPoints: [
      "树化双条件：单桶链表长度 >= 8 且数组容量 >= 64（否则优先触发扩容而非树化）；节点数退回 <= 6 时还原为链表防止频繁树化震荡。",
      "容量恒为 2 的幂次：可用 (n - 1) & hash 替代高昂取模运算；1.8 扩容时元素只需看 (e.hash & oldCap) == 0 留在原位或移动到 oldIndex + oldCap，且改用尾插法消除 1.7 多线程扩容头插成环死循环。",
      "ConcurrentHashMap 1.8 支持多线程协助扩容（ForwardingNode 标记已迁移桶），size() 借鉴 LongAdder 分段 CounterCell 统计并发计数，且键值均不允许为 null（避免并发下二义性）。",
    ],
    pitfall:
      "自定义对象作为 HashMap 的 Key 时，必须同时重写 hashCode() 与 equals()，且尽可能保持 Key 字段不可变——若入表后修改参与哈希计算的字段，会导致该元素再也 get 不到并引发内存泄漏。",
    interviewQAs: [
      {
        q: "为什么 ConcurrentHashMap 1.8 把 ReentrantLock 换成了 synchronized？",
        a: "JDK 6 之后 synchronized 经过偏向/轻量级锁与自旋优化性能已与 ReentrantLock 持平；且直接锁 Node 头节点无需每个桶额外继承 AQS 对象，大幅节省内存开销。",
      },
    ],
    tags: ["HashMap", "ConcurrentHashMap", "红黑树"],
  },
  {
    id: "java-jmm-volatile-sync",
    domain: "Java 基础",
    title: "JMM 内存模型、volatile 语义与 synchronized 锁升级过程",
    frequency: "高频必考",
    corePrinciple:
      "JMM 通过主内存与工作内存抽象屏蔽硬件差异，以 Happens-Before 规则保证并发可见性与有序性；volatile 通过内存屏障保证可见性与禁止指令重排（不保证复合操作原子性）；synchronized 依托对象头 Mark Word 动态完成无锁→偏向锁→轻量级锁→重量级锁升级。",
    keyPoints: [
      "volatile 写前插 StoreStore、写后插 StoreLoad 屏障；经典应用包括双重检查锁单例（DCL 防止 new 对象指令重排导致拿到半初始化实例）与状态标志位。",
      "synchronized 锁升级：无锁 → 偏向锁（Mark Word 记录线程 ID，注：JDK 15+ 默认废弃偏向锁）→ 轻量级锁（CAS 自旋竞争栈帧 Lock Record）→ 重量级锁（膨胀为 ObjectMonitor，竞争线程进入内核态阻塞队列）。",
      "CAS 底层依赖 Unsafe / VarHandle 的 CPU 原子指令（x86 cmpxchg + lock 前缀），存在 ABA 问题（用 AtomicStampedReference 版本号解决）与高争用自旋耗 CPU（用 LongAdder 分散热点）。",
    ],
    pitfall:
      "volatile int count = 0; count++ 绝非线程安全！它包含读→加 1→写回三步字节码，并发下必丢更新，应改用 AtomicInteger 或 LongAdder。",
    interviewQAs: [
      {
        q: "双重检查锁单例模式（DCL）中，为什么 instance 必须加 volatile？",
        a: "new Singleton() 编译后分为分配内存、初始化对象、将引用指向内存三步，JIT 可能将 2 和 3 重排。若不加 volatile，线程 B 在外层判空时可能拿到尚未初始化完毕的半成品对象并报错。",
      },
    ],
    tags: ["JMM", "volatile", "锁升级"],
  },
  {
    id: "java-threadpool",
    domain: "Java 基础",
    title: "ThreadPoolExecutor 七大参数、执行流程与线上调优实践",
    frequency: "高频必考",
    corePrinciple:
      "线程池复用核心线程避免频繁创建销毁开销并控制并发上限。任务提交遵循严格顺序：先核心线程 → 核心满入阻塞队列 → 队列满才建非核心线程至 maximumPoolSize → 全满触发拒绝策略。",
    keyPoints: [
      "严禁使用 Executors.newFixedThreadPool / newCachedThreadPool：前者底层用无界 LinkedBlockingQueue 易堆积 OOM，后者最大线程数 Integer.MAX_VALUE 易创建海量线程 OOM；必须手动 new ThreadPoolExecutor 显式指定有界队列与自定义命名线程工厂。",
      "四种内置拒绝策略：AbortPolicy（默认抛异常）、CallerRunsPolicy（退回调用线程执行形成背压，注意别阻塞主 IO 线程如 Tomcat/Netty EventLoop）、DiscardPolicy、DiscardOldestPolicy。",
      "线程数经验估算：CPU 密集型约 N + 1；IO 密集型约 2N 或 N * (1 + WT/ST)，生产最佳实践是接入动态线程池（如 Hippo4j/DynamicTp）配合压测与监控动态调参。",
    ],
    pitfall:
      "使用 submit() 提交任务时，任务内抛出的未捕获异常会被吞进 FutureTask 中，如果不调用 future.get() 线上日志完全静默无报错！务必在任务内 try-catch 或重写 afterExecute 统一打日志。",
    interviewQAs: [
      {
        q: "ThreadPoolExecutor 如何区分核心线程与非核心线程？",
        a: "源码中其实并不给 Worker 打「核心/非核心」标签，而是在 getTask() 拉取任务时动态判断当前 workerCount > corePoolSize（或开启了 allowCoreThreadTimeOut）：超额线程走 poll(keepAliveTime) 超时即销毁，其余走 take() 永久阻塞。",
      },
    ],
    tags: ["线程池", "拒绝策略", "背压"],
  },
  {
    id: "java-aqs",
    domain: "Java 基础",
    title: "AQS（AbstractQueuedSynchronizer）原理与并发工具族",
    frequency: "高频必考",
    corePrinciple:
      "AQS 是 JUC 同步器的核心骨架（ReentrantLock、Semaphore、CountDownLatch、ReentrantReadWriteLock 均基于它构建），内部用单个 volatile int state 表示同步状态 + CLH 变体双向 FIFO 队列管理竞争失败的阻塞线程。",
    keyPoints: [
      "独占模式（ReentrantLock）：CAS 抢 state（0→1），重入则 state++；抢不到则封装 Node 入尾并 LockSupport.park() 挂起，释放归零时 unpark 后继节点。",
      "公平锁 vs 非公平锁：非公平锁在 lock() 入口直接先尝试一次 CAS 插队（吞吐更高，减少线程唤醒切换）；公平锁必须先检查 !hasQueuedPredecessors() 确认队列无人排队才抢锁。",
      "共享模式：CountDownLatch 将 state 初始化为 N，countDown() 递减至 0 唤醒全部 await() 线程；Semaphore 以 state 表示许可数做精准限流。",
    ],
    pitfall:
      "ReentrantLock 支持可中断锁（lockInterruptibly）、超时尝试（tryLock）与多条件精准唤醒（Condition），但务必把 lock() 放在 try 块外面、unlock() 放在 finally 块第一行，防止加锁失败也误调 unlock。",
    interviewQAs: [
      {
        q: "AQS 唤醒阻塞队列节点时，为什么从尾节点（tail）往前找而不是从头往后找？",
        a: "因为节点入队 enq() 时是先 CAS 设置 tail 再把旧 tail.next 指向新节点，在并发瞬间可能出现 next 指针尚未连上但 prev 已就绪的窗口，从 tail 沿着 prev 向前遍历保证绝不会漏掉刚入队的节点。",
      },
    ],
    tags: ["AQS", "ReentrantLock", "CLH队列"],
  },
  {
    id: "java-jvm-gc",
    domain: "Java 基础",
    title: "JVM 内存区域、双亲委派与 G1 / ZGC 垃圾回收器",
    frequency: "高频必考",
    corePrinciple:
      "JVM 运行时划分为线程私有（程序计数器、虚拟机栈、本地方法栈）与线程共享（堆、JDK 8+ 本地内存元空间 Metaspace）。对象大多朝生夕死，现代回收器通过分代 + Region 化 + 并发标记大幅压低 STW 停顿。",
    keyPoints: [
      "类加载双亲委派：加载请求逐级委派给父加载器（App → Platform/Ext → Bootstrap），防止核心类库（如 java.lang.String）被篡改；SPI（JDBC DriverManager）、Tomcat 多应用隔离通过线程上下文类加载器或自定义加载器打破双亲委派。",
      "G1（JDK 9+ 默认）：将堆切分为等大 Region（1~32MB），通过 Remembered Set（RSet）解决跨代引用，维护停顿预测模型（-XX:MaxGCPauseMillis）优先回收垃圾比例最高的 Region（Garbage First）。",
      "ZGC（JDK 17/21 生产成熟，21 支持分代 ZGC）：利用染色指针（Colored Pointers）+ 读屏障实现几乎全阶段并发，TB 级堆也能把 STW 稳定压在亚毫秒（<1ms）级别。",
    ],
    pitfall:
      "ThreadLocal 内存泄漏经典原因：ThreadLocalMap 的 Key 是弱引用（GC 后变 null），但 Value 仍是强引用，在线程池复用线程场景下若用完不调 remove()，Value 永远无法回收最终引发 OOM。",
    interviewQAs: [
      {
        q: "可达性分析中，三色标记法在并发标记阶段如何解决「漏标」问题？",
        a: "漏标需同时满足「黑指向白 + 灰断开白」。CMS 使用增量更新（写屏障记录黑→白新引用，重新扫描黑节点）；G1 使用原始快照 SATB（写屏障记录灰→白被删除的旧引用，把该白节点直接标记存活，效率更高）。",
      },
    ],
    tags: ["JVM", "G1", "ZGC", "双亲委派"],
  },
  {
    id: "java-virtual-threads",
    domain: "Java 基础",
    title: "Java 21 虚拟线程（Virtual Threads）原理与 Pinning 避坑",
    frequency: "核心进阶",
    corePrinciple:
      "虚拟线程是 JVM 调度的轻量级用户态协程（M:N 映射到少量载体平台线程 ForkJoinPool）。遇到网络/磁盘等阻塞 I/O 时，JVM 自动卸载（unmount）虚拟线程栈帧到堆上并释放载体线程服务其他请求，用同步写法即可收获异步高并发吞吐。",
    keyPoints: [
      "创建成本极低（初始栈仅数百字节，单机轻松支撑百万级并发连接），Spring Boot 3.2+ 只需一行 spring.threads.virtual.enabled=true 即可开启。",
      "核心思想变化：虚拟线程用完即丢，绝不要用线程池去池化虚拟线程！并发限流应改用 Semaphore 而不是线程池大小。",
      "Pinning（钉住）陷阱：在 JDK 21 中，若虚拟线程在 synchronized 同步块或 JNI 本地方法内发生阻塞 I/O，无法从载体线程卸载会拖累吞吐，应把长耗时 I/O 临界区改用 ReentrantLock（JDK 24 JEP 491 已彻底解除 synchronized pinning）。",
    ],
    pitfall:
      "切忌在百万级虚拟线程中滥用 ThreadLocal 缓存大对象（如 1MB ByteBuffer），内存会瞬间乘以百万级爆炸，建议配合对象池或 JDK 21+ ScopedValue。",
    interviewQAs: [
      {
        q: "虚拟线程能加快 CPU 密集型计算的速度吗？",
        a: "不能！虚拟线程的本质是在 I/O 阻塞期间不浪费 OS 线程，提升的是高并发 I/O 吞吐量（利特尔法则），不会增加 CPU 算力；纯 CPU 密集任务反而多了少量调度开销。",
      },
    ],
    tags: ["Java21", "虚拟线程", "Pinning"],
  },

  // ==================== 9. 计算机网络 (5) ====================
  {
    id: "net-tcp-handshake",
    domain: "计算机网络",
    title: "TCP 三次握手、四次挥手与 TIME_WAIT 深度解析",
    frequency: "高频必考",
    corePrinciple:
      "三次握手验证双方发送与接收能力均正常并同步初始序列号（ISN），防止历史失效 SYN 报文导致服务端建立空连接浪费资源；四次挥手因 TCP 全双工特性，被动关闭方收到 FIN 后可能还有未发完的数据，需先 ACK 再单独发 FIN。",
    keyPoints: [
      "为什么主动关闭方必须等待 TIME_WAIT（2MSL，Linux 默认 60s）？①确保最后一个 ACK 能到达被动方（若丢失，被动方重传 FIN 仍可响应）；②让本次连接所有迷途旧报文在网络中自然消逝，避免干扰后续同四元组新连接。",
      "高并发短连接导致大量 TIME_WAIT 耗尽本地端口：优先改用 HTTP Keep-Alive / 连接池复用；其次调优 net.ipv4.tcp_tw_reuse=1 与扩大本地端口范围 ip_local_port_range。",
      "服务端出现大量 CLOSE_WAIT 几乎必是代码 Bug（被动关闭方收到对端 FIN 后未调用 close() 释放 Socket/HTTP 响应流）。",
    ],
    pitfall:
      "SYN Flood 攻击会塞满半连接队列（SYN Queue），线上需开启 net.ipv4.tcp_syncookies=1 并适当调大 somaxconn 与 tcp_max_syn_backlog。",
    interviewQAs: [
      {
        q: "四次挥手有没有可能合并成三次？",
        a: "可以！如果开启了 TCP 延迟确认（Delayed ACK），且被动关闭方收到 FIN 时恰好已没有待发送数据、应用层立即 close()，内核会把对 FIN 的 ACK 与自己的 FIN 合并在同一个报文发出。",
      },
    ],
    tags: ["三次握手", "TIME_WAIT", "CLOSE_WAIT"],
  },
  {
    id: "net-tcp-congestion",
    domain: "计算机网络",
    title: "TCP 可靠传输、流量控制与拥塞控制（慢启动 / BBR）",
    frequency: "高频必考",
    corePrinciple:
      "TCP 通过序列号/确认应答、超时重传、滑动窗口流量控制（保护接收方不被打爆）和拥塞控制（保护中间网络链路不瘫痪）实现面向字节流的可靠传输。",
    keyPoints: [
      "发送窗口大小 = min(接收方通告窗口 rwnd, 拥塞窗口 cwnd)。",
      "经典拥塞控制四阶段：①慢启动（cwnd 指数翻倍至 ssthresh）；②拥塞避免（每 RTT 线性 +1）；③快重传（连收 3 个重复 ACK 立即重传不等 RTO 超时）；④快恢复（ssthresh 减半，cwnd 降至新 ssthresh 继续线性增长，而非打回 1）。",
      "Linux 4.9+ 引入 Google BBR 算法：不再把「丢包」等同于拥塞，而是主动测量链路瓶颈带宽与最小 RTT，在弱网和高延迟跨洋链路上吞吐显著优于 Cubic。",
    ],
    pitfall:
      "Nagle 算法（攒满 MSS 才发）与 Delayed ACK（攒 40ms 再回确认）同时开启时，在「写-写-读」模式下会产生经典的 40ms 额外延迟！RPC/数据库客户端通常需开启 TCP_NODELAY 禁用 Nagle。",
    interviewQAs: [
      {
        q: "TCP 粘包与拆包是怎么产生的？Netty 中如何解决？",
        a: "TCP 是面向无边界字节流的协议，底层按 MSS 和缓冲区状态合并或拆分发送。解决核心是在应用层定义消息边界：定长协议、分隔符协议或最主流的「长度字段头 + 消息体」（Netty LengthFieldBasedFrameDecoder）。",
      },
    ],
    tags: ["拥塞控制", "滑动窗口", "TCP_NODELAY"],
  },
  {
    id: "net-http-evolution",
    domain: "计算机网络",
    title: "HTTP/1.1 vs HTTP/2 多路复用 vs HTTP/3（QUIC）演进",
    frequency: "高频必考",
    corePrinciple:
      "HTTP 协议演进的核心主线就是不断消除「队头阻塞（HOL Blocking）」与降低握手延迟，提升现代 Web 与微服务通信效率。",
    keyPoints: [
      "HTTP/1.1：默认 Keep-Alive 复用 TCP，但同一连接必须串行一问一答（应用层队头阻塞），浏览器被迫开 6 个并发连接，且明文 Header 重复传输臃肿。",
      "HTTP/2：引入二进制分帧层 + 单 TCP 连接多路复用（不同 Stream 并发交错收发）+ HPACK 头部压缩 + 服务端推送；但底层仍是单条 TCP，任意一个 TCP 包丢失仍会卡住整条连接所有 Stream（传输层队头阻塞）。",
      "HTTP/3（QUIC）：彻底改用 UDP 并在用户态实现可靠传输 + 内置 TLS 1.3（首连 1-RTT、复用 0-RTT）+ Stream 间完全独立无队头阻塞 + Connection ID 支持 Wi-Fi/5G 切换不断连。",
    ],
    pitfall:
      "gRPC 底层基于 HTTP/2 多路复用，在 Kubernetes 中通过默认 L4 Service 负载均衡时，因为客户端长期复用同一条 TCP 长连接，所有请求会全部打到同一个后端 Pod！必须启用客户端负载均衡或 L7 代理（Envoy/Istio）。",
    interviewQAs: [
      {
        q: "为什么 HTTP/3 基于 UDP 而不是直接改造操作系统内核的 TCP？",
        a: "全球互联网大量老旧路由器、防火墙等中间盒（Middlebox）深度固化了对 TCP 扩展选项的假定且难以升级操作系统内核；基于 UDP 在用户态迭代 QUIC 可绕过僵化中间设备并快速发布演进。",
      },
    ],
    tags: ["HTTP/2", "HTTP/3", "QUIC", "队头阻塞"],
  },
  {
    id: "net-https-tls",
    domain: "计算机网络",
    title: "HTTPS 加密原理、TLS 1.3 握手与 CA 证书信任链",
    frequency: "高频必考",
    corePrinciple:
      "HTTPS = HTTP + TLS，巧妙结合三类密码学技术：非对称加密（ECDHE）安全协商会话密钥、对称加密（AES-GCM / ChaCha20）高速加密业务数据、数字签名与 CA 证书体系防止中间人攻击。",
    keyPoints: [
      "TLS 1.2 需 2-RTT 握手；TLS 1.3 砍掉不安全静态 RSA 密钥交换，客户端在 ClientHello 直接携带 ECDHE 公钥参数，仅需 1-RTT 即可加密通信，并原生具备前向保密性（PFS，即使私钥日后泄露也无法解密历史抓包）。",
      "证书校验流程：客户端用内置根 CA 公钥逐级验证证书签名合法性、域名（SAN）匹配、有效期与吊销状态（OCSP Stapling），防伪造证书。",
      "为什么不全程用非对称加密？非对称加密（RSA/ECC）运算量比对称加密（AES）高出数百至上千倍，故仅在握手阶段用于交换临时对称密钥。",
    ],
    pitfall:
      "后端服务调用外部 HTTPS 接口若图省事配置了「信任所有证书（TrustAllCerts）」，会彻底丧失防中间人攻击能力，属于高危安全漏洞。",
    interviewQAs: [
      {
        q: "什么是前向保密性（Perfect Forward Secrecy, PFS）？",
        a: "每次 TLS 会话都通过 ECDHE 临时生成一次性的随机密钥对协商会话密钥，会话结束即销毁，不依赖服务器长期私钥加密密钥，因此即便服务器私钥未来泄露，攻击者也无法解密过去录制的密文流量。",
      },
    ],
    tags: ["HTTPS", "TLS1.3", "CA证书"],
  },
  {
    id: "net-url-to-page",
    domain: "计算机网络",
    title: "从浏览器输入 URL 到页面渲染全链路（含 DNS / CDN / 反向代理）",
    frequency: "核心进阶",
    corePrinciple:
      "串联前端、网络、网关与后端全栈知识的经典综合题：DNS 解析 → CDN/边缘节点就近接入 → TCP + TLS 建连 → Nginx 反向代理负载均衡 → 后端服务处理 → 响应回传与浏览器解析渲染。",
    keyPoints: [
      "DNS 分级查询顺序：浏览器缓存 → OS 缓存 & hosts → 本地递归 DNS（ISP/8.8.8.8）→ 根域名服务器 → 顶级域（.com）→ 权威域名服务器（如 Cloudflare DNS）。",
      "CDN（内容分发网络）：通过智能 DNS 将域名 CNAME 导向离用户最近的边缘 PoP 节点，静态资源边缘命中直接返回，动态请求回源加速。",
      "Nginx 反向代理常用负载均衡策略：轮询、加权轮询、IP Hash（会话保持）、最少连接（least_conn），并可配置被动健康检查与熔断重试。",
    ],
    pitfall:
      "HTTP 强缓存（Cache-Control: max-age）直接不发请求；协商缓存（ETag / If-None-Match 优先级高于 Last-Modified）命中返回 304 Not Modified。前端 SPA 入口 index.html 应禁用强缓存，带哈希的 JS/CSS 资产开 immutable 长期强缓存。",
    interviewQAs: [
      {
        q: "正向代理和反向代理的本质区别是什么？",
        a: "正向代理代表「客户端」发请求，隐藏客户端真实身份（如企业出网代理）；反向代理代表「服务端」接请求，隐藏真实后端集群拓扑并承担 SSL 卸载、负载均衡、限流与 WAF 防护（如 Nginx / Cloudflare）。",
      },
    ],
    tags: ["DNS", "CDN", "反向代理", "HTTP缓存"],
  },

  // ==================== 10. 操作系统 (5) ====================
  {
    id: "os-process-thread",
    domain: "操作系统",
    title: "进程、线程、协程区别与上下文切换开销分析",
    frequency: "高频必考",
    corePrinciple:
      "进程是操作系统资源分配的基本单位（拥有独立虚拟地址空间、文件描述符表）；线程是 CPU 调度的基本单位（共享进程堆与全局数据，独享栈与寄存器）；协程（如 Java 虚拟线程 / Go goroutine）是用户态轻量调度单元，切换无需陷入内核态。",
    keyPoints: [
      "进程切换开销最大：除了保存 CPU 寄存器与栈指针，还需切换页表基址寄存器（CR3），导致 TLB 快表失效和大量 CPU Cache Miss。",
      "线程切换仍需陷入内核态（约数微秒）；当线程数远超 CPU 核数且锁竞争激烈时，大量 CPU 会浪费在内核调度而非业务计算上（可用 vmstat 的 cs 列监控）。",
      "进程间通信（IPC）六大方式：管道（Pipe）、命名管道（FIFO）、消息队列、信号量、共享内存（速度最快，无需内核拷贝，需配合信号量同步）、Socket（可跨主机）。",
    ],
    pitfall:
      "线上排查服务变慢时，如果 CPU 利用率中 sy（内核态占比）异常高且 vmstat cs（上下文切换）飙升到数十万/秒，往往是线程数过多或锁竞争过于激烈所致。",
    interviewQAs: [
      {
        q: "为什么说共享内存是最快的进程间通信（IPC）方式？",
        a: "管道与 Socket 通信需要经历「用户态→内核缓冲区→目标用户态」两次内存拷贝和系统调用；共享内存直接将同一块物理内存映射到多个进程的虚拟地址空间，读写直接生效零拷贝。",
      },
    ],
    tags: ["进程线程", "上下文切换", "IPC"],
  },
  {
    id: "os-epoll",
    domain: "操作系统",
    title: "Linux I/O 多路复用：select / poll / epoll 底层红黑树与 ET/LT 模式",
    frequency: "高频必考",
    corePrinciple:
      "I/O 多路复用让单个线程高效监控成千上万个 Socket 连接（Nginx、Redis、Netty 均基于 epoll）。epoll 通过内核事件表红黑树 + 回调机制 + 就绪双向链表，把每次查找就绪 fd 的复杂度从 O(n) 降至 O(1)。",
    keyPoints: [
      "select：受限 FD_SETSIZE=1024，每次调用需把全量 fd 位图从用户态拷贝到内核态，内核 O(n) 轮询扫描，返回后用户态还要 O(n) 遍历。",
      "poll：改用链表突破 1024 上限，但仍未解决全量拷贝与 O(n) 线性扫描的本质瓶颈。",
      "epoll 三函数：epoll_create 创建内核红黑树与就绪链表 rdlist；epoll_ctl O(log n) 增删 fd 并注册网卡中断回调（数据就绪自动挂入 rdlist）；epoll_wait 直接 O(1) 取走就绪链表。",
      "触发模式：LT（水平触发，默认，缓冲区未读完下次仍通知，编程安全）；ET（边缘触发，仅状态变化通知一次，必须配合非阻塞 I/O 循环 read 直到 EAGAIN，减少 epoll_wait 唤醒次数，Nginx/Netty 首选）。",
    ],
    pitfall:
      "epoll 在高并发且「活跃连接占比不高」的场景优势压倒性；若连接总数极少且几乎 100% 始终活跃，回调机制相对 select 反而没有明显优势。",
    interviewQAs: [
      {
        q: "为什么 Java NIO 在 Linux 上默认使用 epoll？Netty 的 Reactor 线程模型怎么配合它？",
        a: "Netty 主从多线程 Reactor 中，BossGroup 的 epoll 专职 accept 新连接并分发，WorkerGroup 的多个 EventLoop 各自绑定一个独立 Selector（epoll 实例）循环处理读写事件，全程无锁化且避免阻塞业务。",
      },
    ],
    tags: ["epoll", "I/O多路复用", "Netty"],
  },
  {
    id: "os-zero-copy",
    domain: "操作系统",
    title: "Linux 零拷贝技术（mmap / sendfile）与 Kafka / Netty 实战",
    frequency: "高频必考",
    corePrinciple:
      "传统文件网络传输（read + write）需要 4 次上下文切换与 4 次数据拷贝（磁盘→内核页缓存→用户缓冲区→Socket 缓冲区→网卡）。零拷贝通过消除「CPU 参与的内核态↔用户态冗余拷贝」大幅提升吞吐。",
    keyPoints: [
      "mmap + write：将内核页缓存直接映射到用户虚拟地址，省掉 1 次 CPU 拷贝（4 次切换 + 3 次拷贝），适合 RocketMQ CommitLog 顺序读写（需要修改或随机定位文件内容）。",
      "sendfile（Linux 2.4+ 配合网卡 SG-DMA 聚集拷贝）：数据从磁盘 DMA 进页缓存后，直接把描述符与长度传给 Socket 缓冲区，再由网卡直接从页缓存 DMA 发出——全程仅 2 次上下文切换、2 次 DMA 拷贝、0 次 CPU 拷贝！",
      "Kafka 的 transferTo()（底层调用 Linux sendfile）与 Netty FileRegion 就是大文件高吞吐零拷贝的典范。",
    ],
    pitfall:
      "超过数 GB 的超大文件不宜直接用 PageCache + sendfile，否则会瞬间挤占干净全部热数据页缓存！此时应切换为「异步 I/O（AIO/io_uring）+ Direct I/O」绕过 PageCache。",
    interviewQAs: [
      {
        q: "零拷贝里的「零」是指一次拷贝都不发生吗？",
        a: "不是，硬件层面磁盘到内存、内存到网卡的 DMA 传输不可避免。「零拷贝」特指零次 CPU 参与的内存拷贝（尤其是绕过无意义的用户态来回搬运），解放 CPU 算力。",
      },
    ],
    tags: ["零拷贝", "sendfile", "mmap", "PageCache"],
  },
  {
    id: "os-virtual-memory",
    domain: "操作系统",
    title: "虚拟内存、多级页表、TLB 快表与缺页中断",
    frequency: "核心进阶",
    corePrinciple:
      "操作系统为每个进程提供独立的连续虚拟地址空间，通过 MMU 硬件查询页表按需映射到离散物理内存页（通常 4KB），既实现了进程间内存强隔离，又允许运行超出物理内存大小的程序。",
    keyPoints: [
      "为什么用多级页表（x86-64 为 4 级页表）？如果用单级页表覆盖 4GB 地址空间，单进程就需要 4MB 连续页表内存；多级页表按需分配二级以下页表，未使用的虚拟空间不占任何内存。",
      "TLB（Translation Lookaside Buffer）是位于 MMU 内的高速地址转换缓存（快表），命中 TLB 时无需访问多级内存页表即可完成虚拟→物理地址翻译。",
      "缺页中断（Page Fault）：malloc/mmap 分配的只是虚拟地址，首次真正读写访问时触发缺页中断，内核才真正分配物理页帧（次缺页）或从磁盘/Swap 换入（主缺页）。",
    ],
    pitfall:
      "数据库（MySQL/Redis）与 Elasticsearch 宿主机通常建议关闭或最小化 Swap（vm.swappiness=1 或 0），因为内存页被换出到磁盘引发主缺页时，接口延迟会瞬间从微秒飙升到几十毫秒导致服务雪崩。",
    interviewQAs: [
      {
        q: "fork() 创建子进程（例如 Redis bgsave）为什么几乎瞬间完成？",
        a: "得益于写时复制（Copy-on-Write, COW）：fork() 只复制父进程的页表并把共享物理页标为只读，并不拷贝实际数据页；仅当父进程后续修改某页数据时触发缺页保护异常，内核才按需拷贝该 4KB 物理页。",
      },
    ],
    tags: ["虚拟内存", "缺页中断", "写时复制"],
  },
  {
    id: "os-deadlock-user-kernel",
    domain: "操作系统",
    title: "用户态/内核态切换与操作系统死锁四大必要条件",
    frequency: "核心进阶",
    corePrinciple:
      "CPU 通过特权环（x86 Ring 0 内核态 / Ring 3 用户态）保护关键硬件与内存指令，用户程序唯有经系统调用、外部中断或异常才能陷入内核态；死锁则是并发资源竞争满足四大条件时的永久僵局。",
    keyPoints: [
      "触发用户态→内核态切换的三种场景：①系统调用（read/write/epoll_wait/futex）；②硬件中断（时钟中断、网卡收包）；③异常（缺页中断、除零异常）。",
      "死锁四大必要条件（缺一不可）：①互斥条件；②占有且等待（请求与保持）；③不可剥夺；④循环等待。",
      "工程中破坏死锁最实用的手段是破坏「循环等待」（全局按资源 ID 升序加锁，例如转账业务统一先锁较小 accountId 再锁较大 accountId）或破坏「占有且等待」（带超时的 tryLock 拿不到全部锁即回退释放）。",
    ],
    pitfall:
      "Java 中排查死锁可直接用 jstack <pid> 或 Arthas thread -b，JVM 会自动检测并标出 Found one Java-level deadlock 及双方等待的锁对象与代码行号。",
    interviewQAs: [
      {
        q: "vDSO 机制为什么能让 System.currentTimeMillis() / gettimeofday 极快？",
        a: "Linux 内核通过 vDSO 将只读时间页直接映射到用户态虚拟地址空间，读取系统时间无需真正执行 syscall 陷入内核态，避免了特权级切换开销。",
      },
    ],
    tags: ["内核态", "死锁四条件", "系统调用"],
  },
];
